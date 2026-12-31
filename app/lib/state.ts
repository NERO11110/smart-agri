import { supabase } from "./supabase";
import type { FarmSlot, HarvestedItem, PickupTicket } from "./crops";

export type SmartAgriState = {
  user_id: string;
  coin: number;
  tomato_seeds: number;
  strawberry_seeds: number;
  lettuce_seeds: number;
  basil_seeds: number;
  babyleaf_seeds: number;
  farms_json: FarmSlot[];
  harvested_crops_json: HarvestedItem[];
  pickup_ticket_json: PickupTicket;
};

export async function loadState(): Promise<SmartAgriState | null> {
  let { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) return null;
    session = data.session;
  }

  let { data } = await supabase
    .from("smart_agri_state")
    .select("*")
    .eq("user_id", session.user.id)
    .maybeSingle();

  if (!data) {
    const { data: created } = await supabase
      .from("smart_agri_state")
      .insert({ user_id: session.user.id })
      .select("*")
      .single();
    data = created;
  }

  if (!data) return null;

  return {
    ...data,
    farms_json: Array.isArray(data.farms_json) ? data.farms_json : [null, null, null],
    harvested_crops_json: Array.isArray(data.harvested_crops_json)
      ? data.harvested_crops_json
      : [],
    pickup_ticket_json: data.pickup_ticket_json ?? null,
  } as SmartAgriState;
}

export async function saveState(
  userId: string,
  patch: Partial<Omit<SmartAgriState, "user_id">>
) {
  await supabase
    .from("smart_agri_state")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("user_id", userId);
}