import { Icon } from "@/components/icons";
import { RATINGS } from "@/lib/review";

export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`별점 5점 만점에 ${rating}점`} className="flex gap-0.5 text-wine">
      {RATINGS.map((value) => (
        <Icon key={value} name="star" filled={value <= rating} size={18} />
      ))}
    </span>
  );
}
