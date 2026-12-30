"use client";

import { getNexoraWalletClient } from "./supabase";

export type NexoraGift = { code: string; name: string; coin_cost: number; visual_key: string; sort_order: number };
export type NexoraGiftTransfer = {
  id: string; sender_id: string | null; recipient_id: string; gift_code: string;
  gift_name: string; coin_amount: number; quantity: number; created_at: string;
  sender_username?: string | null; recipient_username?: string | null;
};
export type NexoraWalletSnapshot = {
  userId: string; balance: number; transfers: NexoraGiftTransfer[]; gifts: NexoraGift[];
};

export async function loadNexoraWallet(): Promise<NexoraWalletSnapshot> {
  const supabase = getNexoraWalletClient();
  if (!supabase) throw new Error("A conexão da carteira não está configurada no ambiente.");
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Entre na sua conta Nexora para acessar a carteira.");
  const { data: authoritativeBalance, error: balanceError } = await supabase.rpc("nexora_get_wallet_balance");
  if (balanceError) throw balanceError;
  const [transfers, gifts] = await Promise.all([
    supabase.from("nexora_gift_transfers")
      .select("id,sender_id,recipient_id,gift_code,gift_name,coin_amount,quantity,created_at")
      .or("sender_id.eq." + auth.user.id + ",recipient_id.eq." + auth.user.id)
      .order("created_at", { ascending: false }).limit(50),
    supabase.from("nexora_gifts").select("code,name,coin_cost,visual_key,sort_order")
      .eq("active", true).neq("code", "credito-inicial").order("sort_order"),
  ]);
  if (transfers.error) throw transfers.error;
  if (gifts.error) throw gifts.error;
  const rawTransfers = (transfers.data || []) as NexoraGiftTransfer[];
  const profileIds = Array.from(new Set(rawTransfers.flatMap(item => [item.sender_id, item.recipient_id]).filter((id): id is string => Boolean(id))));
  let profileNames = new Map<string, string>();
  if (profileIds.length) {
    const { data: profiles } = await supabase.from("profiles").select("id,username").in("id", profileIds);
    profileNames = new Map((profiles || []).map(profile => [profile.id, profile.username || "perfil"]));
  }
  const enrichedTransfers = rawTransfers.map(item => ({
    ...item,
    sender_username: item.sender_id ? profileNames.get(item.sender_id) || null : null,
    recipient_username: profileNames.get(item.recipient_id) || null,
  }));
  return {
    userId: auth.user.id, balance: Number(authoritativeBalance ?? 0),
    transfers: enrichedTransfers,
    gifts: (gifts.data || []) as NexoraGift[],
  };
}

export async function sendNexoraGift(username: string, giftCode: string, quantity = 1) {
  const supabase = getNexoraWalletClient();
  if (!supabase) throw new Error("A conexão da carteira não está configurada no ambiente.");
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Entre na sua conta para enviar um presente.");
  const cleanUsername = username.trim().replace(/^@/, "").toLowerCase();
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new Error("Quantidade inválida. Escolha entre 1 e 100 unidades.");
  if (cleanUsername.length < 3) throw new Error("Informe o @usuário de quem vai receber.");
  const { data: recipient, error: recipientError } = await supabase
    .from("profiles").select("id,username").eq("username", cleanUsername).maybeSingle();
  if (recipientError) throw recipientError;
  if (!recipient) throw new Error("Não encontramos esse perfil na Nexora.");
  if (recipient.id === auth.user.id) throw new Error("Escolha outra pessoa para receber o presente.");
  const { data, error } = await supabase.rpc("nexora_send_gift", {
    p_recipient_id: recipient.id, p_gift_code: giftCode, p_quantity: quantity, p_idempotency_key: crypto.randomUUID(),
  });
  if (error) throw error;
  return data as { transfer_id: string; balance: number; replayed: boolean };
}


/** Free gift test path, restricted in SQL to the Nexora test account. Never changes wallet balances. */
export async function sendFreeNexoraGiftTest(username: string, giftCode: string, quantity = 1) {
  const supabase = getNexoraWalletClient();
  if (!supabase) throw new Error("A conexão da carteira não está configurada no ambiente.");
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Entre na sua conta para enviar presentes.");
  const cleanUsername = username.trim().replace(/^@/, "").toLowerCase();
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new Error("Quantidade inválida. Escolha entre 1 e 100 unidades.");
  if (cleanUsername.length < 3) throw new Error("Não encontramos o perfil que receberá o presente.");
  const { data: recipient, error: recipientError } = await supabase
    .from("profiles").select("id,username").eq("username", cleanUsername).maybeSingle();
  if (recipientError) throw recipientError;
  if (!recipient) throw new Error("Não encontramos esse perfil na Nexora.");
  const { data, error } = await supabase.rpc("nexora_send_gift_free_test", {
    p_recipient_id: recipient.id,
    p_gift_code: giftCode,
    p_quantity: quantity,
    p_idempotency_key: crypto.randomUUID(),
  });
  if (error) throw error;
  return data as { transfer_id: string; balance: number; replayed: boolean };
}

/** Subscribe to authoritative wallet and transfer changes for one signed-in user. */
export function subscribeNexoraWallet(userId: string, onChange: () => void): () => void {
  const supabase = getNexoraWalletClient();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel("nexora-wallet-" + userId)
    .on("postgres_changes", {
      event: "*", schema: "public", table: "nexora_wallets",
      filter: "user_id=eq." + userId,
    }, onChange)
    .on("postgres_changes", {
      event: "*", schema: "public", table: "nexora_gift_transfers",
      filter: "sender_id=eq." + userId,
    }, onChange)
    .on("postgres_changes", {
      event: "*", schema: "public", table: "nexora_gift_transfers",
      filter: "recipient_id=eq." + userId,
    }, onChange)
    .subscribe();
  return () => { void supabase.removeChannel(channel); };
}
