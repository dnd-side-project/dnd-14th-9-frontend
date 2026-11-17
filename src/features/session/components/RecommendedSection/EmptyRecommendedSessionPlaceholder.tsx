import { Button } from "@/components/Button/Button";
import { PlusIcon } from "@/components/Icon/PlusIcon";

interface EmptyRecommendedSessionPlaceholderProps {
  nickname: string;
  categoryLabel: string;
}

export function EmptyRecommendedSessionPlaceholder({
  nickname,
  categoryLabel,
}: EmptyRecommendedSessionPlaceholderProps) {
  return (
    <div className="bg-surface-strong border-border-default gap-lg md:gap-xl px-md py-2xl md:p-3xl xl:p-4xl flex w-full flex-col items-center justify-center rounded-sm border">
      <div className="text-text-primary text-center text-sm leading-[1.4] font-bold break-keep md:text-xl xl:text-2xl">
        <p className="m-0">
          {/* 공간이 부족해도 어구 중간에서 줄바꿈되지 않도록 nowrap 단위로 분리 */}
          <span className="whitespace-nowrap">{nickname}님,</span>{" "}
          <span className="whitespace-nowrap">
            <span className="text-surface-primary-default">{categoryLabel}</span>에도 관심이
            있으신가요?
          </span>
        </p>
        <p className="m-0 whitespace-nowrap">그렇다면 세션을 직접 만들어보세요!</p>
      </div>
      <Button
        href="/session/create"
        variant="outlined"
        colorScheme="secondary"
        size="medium"
        className="w-32"
        leftIcon={<PlusIcon size="small" />}
        hardNavigate
      >
        세션 만들기
      </Button>
    </div>
  );
}
