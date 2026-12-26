"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

import { useSearchParams } from "next/navigation";

import { Pagination } from "@/components/Pagination/Pagination";
import { useSuspenseMeForEdit } from "@/features/member/hooks/useMemberHooks";
import { parseSessionListSearchParams } from "@/features/session/utils/parseSessionListSearchParams";
import { getCategoryLabel, type CategoryFilter } from "@/lib/constants/category";

import { useRecommendedCarousel } from "../../hooks/useRecommendedCarousel";

import { EmptyRecommendedSessionPlaceholder } from "./EmptyRecommendedSessionPlaceholder";
import { RecommendedGrid } from "./RecommendedGrid";
import { RecommendedGridSkeleton } from "./RecommendedGridSkeleton";
import { collectInterestCategories, resolveRecommendedView } from "./recommendedSection.model";

function SectionHeader({ children, pagination }: { children: ReactNode; pagination?: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="gap-xs flex flex-col">{children}</div>
        {/* Desktop/Tablet: pagination 헤더 우측 */}
        {pagination && <div className="hidden md:block">{pagination}</div>}
      </div>
    </>
  );
}

export function RecommendedSectionContent() {
  const searchParams = useSearchParams();
  const parsedParams = parseSessionListSearchParams(searchParams);
  const { keyword, category, startDate, endDate, durationRange, timeSlots, participants } =
    parsedParams;

  const { data: editData } = useSuspenseMeForEdit();

  const nickname = editData?.result.nickname ?? "";
  const interestCategories = collectInterestCategories([
    editData?.result.firstInterestCategory,
    editData?.result.secondInterestCategory,
    editData?.result.thirdInterestCategory,
  ]);

  const { currentPage, totalPages, handlePageChange } = useRecommendedCarousel(
    interestCategories.length
  );

  // 검색 모드 페이지네이션
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotalPage, setSearchTotalPage] = useState(1);

  const handleSearchPageChange = (page: number) => {
    setSearchPage(Math.max(1, Math.min(page, Math.max(searchTotalPage, 1))));
  };

  const handleMetaChange = (meta: { totalPage: number }) => {
    setSearchTotalPage(meta.totalPage);
  };

  // 검색 필터가 바뀌면 페이지를 1로 리셋
  const prevFiltersRef = useRef({ keyword, category });

  useEffect(() => {
    const prev = prevFiltersRef.current;
    const hasChanged = prev.keyword !== keyword || prev.category !== category;

    if (hasChanged && keyword) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL 파라미터 변경 시 로컬 페이지 상태 동기화
      setSearchPage(1);
    }

    prevFiltersRef.current = { keyword, category };
  }, [keyword, category]);

  // 검색 모드: keyword가 있으면 검색 전용 섹션 표시
  if (keyword) {
    const desktopSearchPagination = (
      <Pagination
        type="fraction"
        currentPage={searchPage}
        totalPage={searchTotalPage}
        onPageChange={handleSearchPageChange}
      />
    );

    const mobileSearchPagination = (
      <Pagination
        type="list"
        currentPage={searchPage}
        totalPage={searchTotalPage}
        onPageChange={handleSearchPageChange}
      />
    );

    return (
      <section className="gap-lg xl:gap-2xl flex flex-col">
        <SectionHeader pagination={desktopSearchPagination}>
          <h2 className="text-text-primary text-lg font-bold md:text-2xl">
            지금 바로 참여할 수 있는 세션
          </h2>
          <p className="text-text-muted text-[13px] md:text-base">
            입력한 검색어와 연관된 세션 중 바로 참여 가능한 방을 우선 보여드려요
          </p>
        </SectionHeader>
        <Suspense fallback={<RecommendedGridSkeleton />}>
          <RecommendedGrid
            keyword={keyword}
            category={category !== "ALL" ? category : undefined}
            filters={{
              startDate: startDate ?? undefined,
              endDate: endDate ?? undefined,
              timeSlots: timeSlots.length > 0 ? timeSlots : undefined,
              durationRange: durationRange ?? undefined,
              participants: participants ?? undefined,
            }}
            page={searchPage}
            onMetaChange={handleMetaChange}
            emptyMessage="바로 참여 가능한 세션이 없습니다"
          />
        </Suspense>
        {/* Mobile: pagination 섹션 하단 center (list 타입) */}
        <div className="flex justify-center md:hidden">{mobileSearchPagination}</div>
      </section>
    );
  }

  // 추천 모드: 기존 로직
  if (interestCategories.length === 0) {
    return null;
  }

  const view = resolveRecommendedView({
    selectedCategory: category,
    interestCategories,
    currentPage,
  });

  if (!view) {
    return null;
  }

  const renderHeader = (paginationNode?: ReactNode) => (
    <SectionHeader pagination={paginationNode}>
      <h2 className="text-text-primary text-lg font-bold md:text-2xl">
        <span className="text-text-brand-default">{nickname}</span> 님을 위한 추천 세션
      </h2>
      <p className="text-text-muted text-[13px] md:text-base">
        설정한 관심 카테고리를 기준으로 세션을 추천해 드려요
      </p>
    </SectionHeader>
  );

  const renderEmptyPlaceholder = (placeholderCategory: CategoryFilter) => (
    <EmptyRecommendedSessionPlaceholder
      nickname={nickname}
      categoryLabel={getCategoryLabel(placeholderCategory)}
    />
  );

  switch (view.type) {
    case "carousel": {
      const desktopCarouselPagination = (
        <Pagination
          type="fraction"
          currentPage={currentPage}
          totalPage={totalPages}
          onPageChange={handlePageChange}
        />
      );

      const mobileCarouselPagination = (
        <Pagination
          type="list"
          currentPage={currentPage}
          totalPage={totalPages}
          onPageChange={handlePageChange}
        />
      );

      return (
        <section className="gap-lg xl:gap-2xl flex flex-col">
          {renderHeader(desktopCarouselPagination)}
          <Suspense fallback={<RecommendedGridSkeleton />}>
            <RecommendedGrid
              category={view.category}
              emptyFallback={renderEmptyPlaceholder(view.category)}
            />
          </Suspense>
          {/* Mobile: pagination 섹션 하단 center (list 타입) */}
          <div className="flex justify-center md:hidden">{mobileCarouselPagination}</div>
        </section>
      );
    }
    case "single":
      return (
        <section className="gap-lg xl:gap-2xl flex flex-col">
          {renderHeader()}
          <Suspense fallback={<RecommendedGridSkeleton />}>
            <RecommendedGrid
              category={view.category}
              emptyFallback={renderEmptyPlaceholder(view.category)}
            />
          </Suspense>
        </section>
      );
    case "empty":
      return (
        <section className="gap-lg xl:gap-2xl flex flex-col">
          {renderHeader()}
          {renderEmptyPlaceholder(view.placeholderCategory)}
        </section>
      );
    default:
      return null;
  }
}
