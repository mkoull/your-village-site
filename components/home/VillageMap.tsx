import VillageScene from "@/components/village/VillageScene";

export default function VillageMap({
  onShowChoices,
}: {
  onShowChoices: () => void;
}) {
  return <VillageScene home onShowChoices={onShowChoices} />;
}
