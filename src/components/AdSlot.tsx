export const SHOW_AD_SLOTS = false;

interface AdSlotProps {
  slotId: string;
}

export function AdSlot({ slotId }: AdSlotProps) {
  if (!SHOW_AD_SLOTS) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className="my-8 flex min-h-[100px] sm:min-h-[90px] w-full items-center justify-center rounded-xl border border-[#E5E7E3] bg-[#F3F4F2] text-xs text-[#6B7571]"
    >
      <span>Advertisement</span>
    </aside>
  );
}
