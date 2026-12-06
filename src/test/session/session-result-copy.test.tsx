import { render, screen } from "@testing-library/react";

import ActivitySummaryCard from "@/features/member/components/Profile/Report/ActivitySummaryCard";
import ReceivedEmojiCard from "@/features/member/components/Profile/Report/ReceivedEmojiCard";
import { GoalAchievementSection } from "@/features/session/components/SessionResult/GoalAchievementSection";
import { ParticipantGoalSection } from "@/features/session/components/SessionResult/ParticipantGoalSection";
import { ParticipantsReportContent } from "@/features/session/components/SessionResult/ParticipantsReportContent";
import { SessionResultContent } from "@/features/session/components/SessionResult/SessionResultContent";
import { sessionServerApi } from "@/features/session/server/api";

jest.mock("@/features/session/server/api", () => ({
  sessionServerApi: {
    getDetail: jest.fn(),
    getMyReport: jest.fn(),
    getReport: jest.fn(),
  },
}));

// ResultNavigationButtons가 useRouter를 쓴다.
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

// 문구만 확인하는 테스트라 SSE·세션 상세·참여자 목록처럼 무거운 하위 컴포넌트는 비운다.
jest.mock("@/features/session/components/SessionDetailSection", () => ({
  SessionDetailSection: () => null,
}));
jest.mock("@/features/session/components/SessionResult/RealtimeMemberEmojiCard", () => ({
  RealtimeMemberEmojiCard: () => null,
}));
jest.mock("@/features/session/components/SessionResult/RealtimeSessionEmojiCard", () => ({
  RealtimeSessionEmojiCard: () => null,
}));
jest.mock("@/features/session/components/SessionResult/ParticipantReactionList", () => ({
  ParticipantReactionList: () => null,
}));

const EMOJI_RESULT = { heartCount: 3, starCount: 1, thumbsUpCount: 2, thumbsDownCount: 0 };

const DETAIL = {
  result: {
    sessionId: 9,
    category: "개발",
    title: "아침 코딩 모각작",
    currentParticipants: 6,
    maxParticipants: 10,
    sessionDurationMinutes: 60,
    startTime: "2026-02-01T10:00:00",
    imageUrl: "/images/thumbnail-fallback.svg",
    summary: "요약",
    notice: "공지",
  },
};

const MY_REPORT = {
  result: {
    sessionMemberResult: {
      focusRate: 80,
      totalFocusSeconds: 1930,
      overallFocusSeconds: 2909,
      achievementRate: 40,
      task: { goal: "Java 공부하기", todos: [] },
      emojiResult: EMOJI_RESULT,
    },
  },
};

const REPORT = {
  result: {
    averageTotalFocusSeconds: 1930,
    averageOverallSeconds: 2909,
    averageAchievementRate: 0,
    averageFocusRate: 80,
    members: [],
    emojiResult: EMOJI_RESULT,
  },
};

describe("세션 결과·리포트 페이지 문구 (Figma 시안)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (sessionServerApi.getDetail as jest.Mock).mockResolvedValue(DETAIL);
    (sessionServerApi.getMyReport as jest.Mock).mockResolvedValue(MY_REPORT);
    (sessionServerApi.getReport as jest.Mock).mockResolvedValue(REPORT);
  });

  describe("결과 페이지", () => {
    it("하단 주 버튼은 '전체 리포트 보기'다", async () => {
      render(await SessionResultContent({ sessionId: "9" }));

      expect(screen.getByText("전체 리포트 보기")).toBeInTheDocument();
      expect(screen.queryByText("참여자 리포트 보기")).not.toBeInTheDocument();
    });

    it("목표 섹션은 '목표 달성 요약'과 새 부가설명을 보여준다", () => {
      render(
        <GoalAchievementSection goal="Java 공부하기" todoList={[]} todoAchievementRate={40} />
      );

      expect(screen.getByText("목표 달성 요약")).toBeInTheDocument();
      expect(
        screen.getByText("이번 세션에서 목표를 얼마나 달성했는지 확인해 보세요")
      ).toBeInTheDocument();
      expect(screen.queryByText("나의 목표 달성 요약")).not.toBeInTheDocument();
      expect(screen.queryByText("세션을 진행하면서 달성한 투두리스트에요")).not.toBeInTheDocument();
    });
  });

  describe("리포트 페이지", () => {
    it("참여자 섹션은 '참여 인원 목록'과 새 부가설명을 보여준다", async () => {
      render(await ParticipantsReportContent({ sessionId: "9" }));

      expect(screen.getByRole("heading", { name: "참여 인원 목록" })).toBeInTheDocument();
      expect(
        screen.getByText("이번 세션을 함께 진행한 참여자에게 리액션을 남겨보세요!")
      ).toBeInTheDocument();
      expect(screen.queryByText("참여자 목록")).not.toBeInTheDocument();
      expect(screen.queryByText("이번 세션에 함께한 참여자들이에요")).not.toBeInTheDocument();
    });

    it("참여자 카드 라벨은 '투두 달성률'과 '집중률'이다", () => {
      render(
        <ul>
          <ParticipantGoalSection
            participantName="각 잡은 호랑이 #1234"
            goal="집중률 100% 달성하기"
            todoAchievementRate={20}
            focusRate={20}
          />
        </ul>
      );

      expect(screen.getByText("투두 달성률")).toBeInTheDocument();
      expect(screen.getByText("집중률")).toBeInTheDocument();
      expect(screen.queryByText("달성률")).not.toBeInTheDocument();
      expect(screen.queryByText("집중도")).not.toBeInTheDocument();
    });
  });

  describe("공용 카드", () => {
    it("활동 요약 카드 문장은 '대비 N% 집중했어요!'다", () => {
      render(
        <ActivitySummaryCard
          data={{ focusedTime: 1930, totalParticipationTime: 2909, focusRate: 80 }}
        />
      );

      expect(screen.getByText("전체 참여 시간 대비 80% 집중했어요!")).toBeInTheDocument();
    });

    it("리액션 카드 제목은 title로 바꿀 수 있고, 기본값은 프로필용 '지금까지 받은 리액션'이다", () => {
      const data = [{ emojiName: "HEART" as const, count: 1 }];

      const { rerender } = render(<ReceivedEmojiCard data={data} />);
      expect(screen.getByText("지금까지 받은 리액션")).toBeInTheDocument();

      rerender(<ReceivedEmojiCard data={data} title="내가 받은 리액션" />);
      expect(screen.getByText("내가 받은 리액션")).toBeInTheDocument();
      expect(screen.queryByText("지금까지 받은 리액션")).not.toBeInTheDocument();
    });
  });
});
