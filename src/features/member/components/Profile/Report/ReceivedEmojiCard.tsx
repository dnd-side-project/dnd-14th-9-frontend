import type { ElementType } from "react";

import { HeartFillIcon } from "@/components/Icon/HeartFillIcon";
import { StarIcon } from "@/components/Icon/StarIcon";
import { ThumbDownIcon } from "@/components/Icon/ThumbDownIcon";
import { ThumbUpIcon } from "@/components/Icon/ThumbUpIcon";
import SectionTitle from "@/components/ReportCard/SectionTitle";
import type { ReceivedEmojiItem } from "@/features/member/types";

const EMOJI_META: Record<string, { label: string; topText: string; icon: ElementType | null }> = {
  HEART: { label: "하트", topText: "하트를 제일 많이 받았어요!", icon: HeartFillIcon },
  THUMBS_UP: { label: "좋아요", topText: "좋아요를 제일 많이 받았어요!", icon: ThumbUpIcon },
  THUMBS_DOWN: { label: "싫어요", topText: "싫어요를 제일 많이 받았어요!", icon: ThumbDownIcon },
  STAR: { label: "별", topText: "별을 제일 많이 받았어요!", icon: StarIcon },
};

interface ReceivedEmojiCardProps {
  data: ReceivedEmojiItem[];
  title?: string;
}

export default function ReceivedEmojiCard({
  data,
  title = "지금까지 받은 리액션",
}: ReceivedEmojiCardProps) {
  const hasAnyReaction = data.some((emoji) => emoji.count > 0);

  // Sort by count descending to get top emoji
  const sortedEmojis = [...data].sort((a, b) => b.count - a.count);
  const topEmoji = sortedEmojis[0];
  const restEmojis = sortedEmojis.slice(1);

  const TopIcon = EMOJI_META[topEmoji.emojiName]?.icon;

  return (
    <div className="gap-sm md:gap-md lg:gap-lg flex flex-1 flex-col">
      <SectionTitle>{title}</SectionTitle>
      {data.length > 0 && (
        <div className="p-xl border-sm border-border-subtle flex min-h-40 flex-wrap items-center justify-center gap-2 rounded-md max-lg:min-h-0 max-lg:items-start max-lg:border-0 max-lg:p-0 md:gap-3 lg:gap-4">
          {hasAnyReaction ? (
            <>
              {/** 큰 이모지 카드 */}
              <div className="px-2xl py-lg bg-surface-strong gap-lg max-lg:border-sm max-lg:border-border-subtle md:px-3xl md:py-2xl lg:px-xl flex flex-col items-center justify-center rounded-md max-lg:w-full max-lg:flex-row max-lg:justify-start max-md:h-[87px] md:max-lg:h-[120px]">
                <p className="text-text-secondary px-lg py-xs flex items-center justify-center text-base font-semibold max-lg:p-0">
                  {TopIcon ? (
                    <TopIcon size="xlarge" className="max-md:size-6" />
                  ) : (
                    EMOJI_META[topEmoji.emojiName]?.label || `${topEmoji.emojiName} 이모지`
                  )}
                </p>
                <div className="md:gap-2xs lg:gap-xs flex flex-col items-center gap-[2px] max-lg:items-start">
                  <p className="text-text-primary text-xl font-semibold md:text-2xl md:font-bold">
                    {topEmoji.count}
                  </p>
                  <p className="text-text-tertiary font-regular text-[11px]">
                    {EMOJI_META[topEmoji.emojiName]?.topText ||
                      `${topEmoji.emojiName} 이모지를 제일 많이 받았어요!`}
                  </p>
                </div>
              </div>

              {/** 작은 이모지 카드들 */}
              {restEmojis.map((emoji) => {
                const Icon = EMOJI_META[emoji.emojiName]?.icon;
                return (
                  <div
                    key={emoji.emojiName}
                    className="gap-xs py-sm px-md bg-surface-strong md:py-xs lg:py-lg flex flex-1 flex-col items-center justify-center self-end rounded-sm max-lg:self-auto max-md:gap-0"
                  >
                    <p className="px-lg py-sm max-md:py-xs flex items-center justify-center">
                      {Icon ? (
                        <Icon
                          size="medium"
                          className="text-text-tertiary max-md:size-5 md:size-7 lg:size-6"
                        />
                      ) : (
                        EMOJI_META[emoji.emojiName]?.label || `${emoji.emojiName} 이모지`
                      )}
                    </p>
                    <p className="text-text-muted font-regular text-[13px] md:text-base">
                      {emoji.count}
                    </p>
                  </div>
                );
              })}
            </>
          ) : (
            <p className="text-text-tertiary font-regular text-sm">아직 받은 리액션이 없어요</p>
          )}
        </div>
      )}
    </div>
  );
}
