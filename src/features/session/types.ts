import type { Category, CategoryFilter } from "@/lib/constants/category";

// TODO(장근호) - 서버 구성 확인 후 수정 작업 진행.
export type ParticipantStatus =
  | "joined" // 입장함 (아직 준비 안 함)
  | "ready" // 준비 완료
  | "working" // 작업 중 (세션 시작 후)
  | "break"; // 휴식 중 (세션 시작 후)

export interface Participant {
  member_id: string;
  nickname: string;
  profileImageUrl?: string;
  bio?: string; // 자기소개
  interest_category: Category;
  socialProvider: "google" | "kakao";
  providerId: string;
  created_at: string;
  updated_at: string;
  // TODO(장근호): 하위 로직 논의
  //   isHost: boolean;
  //   status: ParticipantStatus;
  //   goal?: string;
  //   joinedAt: string;
  //   readyAt?: string; // 호스트는 joinedAt과 동일
}

export type SessionStatus = "waiting" | "active" | "ended";

export interface Session {
  session_room_id: string;
  category: string; // union 변경 필요.
  title: string;
  summary: string;
  notice: string;
  thumbnail_image_url?: string;
  max_capacity: number;
  status: SessionStatus;
  start_time: string; // 실제 시작 시간
  duration_minutes: number;
  member_id: string; // member_id 참조하여 참여인원 정보 가져옴.
  created_at: string;
  updated_at: string;
}

// ============================================
// 세션 목록 조회 API 관련 타입
// ============================================

// Enum 타입들
export type SessionCategory = Category;

// 필터용 카테고리 (ALL 포함)
export type SessionCategoryFilter = CategoryFilter;

export type SessionSort = "POPULAR" | "LATEST" | "DEADLINE_APPROACHING";

export type TimeSlot = "DAWN" | "MORNING" | "AFTERNOON" | "EVENING";

export type DurationRange = "ONE_HOUR_OR_LESS" | "ONE_TO_TWO_HOURS" | "TWO_TO_THREE_HOURS";

export type SessionListStatus = "WAITING" | "IN_PROGRESS";

// 목록 조회 파라미터
export interface SessionListParams {
  keyword?: string;
  category?: SessionCategoryFilter;
  sort?: SessionSort;
  startDate?: string;
  endDate?: string;
  timeSlots?: TimeSlot[];
  durationRange?: DurationRange;
  participants?: number;
  requiredFocusRate?: number;
  requiredAchievementRate?: number;
  page?: number;
  size?: number;
}

// 목록 아이템
export interface SessionListItem {
  sessionId: number;
  category: SessionCategory;
  title: string;
  hostNickname: string;
  status: SessionListStatus;
  currentParticipants: number;
  maxParticipants: number;
  sessionDurationMinutes: number;
  startTime: string;
  imageUrl: string;
  /** 세션 한 줄 소개 */
  summary?: string;
}

// 목록 응답
export interface SessionListResponse {
  listSize: number;
  totalPage: number;
  totalElements: number;
  isFirst: boolean;
  isLast: boolean;
  sessions: SessionListItem[];
}

// ============================================
// 세션 생성 API 관련 타입
// ============================================

// 세션 생성 요청
export interface CreateSessionRequest {
  title: string; // 제목 (최대 20자)
  summary: string; // 세션 요약 (최대 50자)
  notice: string; // 공지사항 (최대 100자)
  category: SessionCategory; // 카테고리
  startTime: string; // 시작 시간 (현재로부터 5분 이후)
  sessionDurationMinutes: number; // 세션 진행 시간 (분, 양수)
  maxParticipants: number; // 최대 참가 인원 (양수)
  requiredFocusRate?: number; // 최소 집중도 기준 (기본값 0)
  requiredAchievementRate?: number; // 최소 달성률 기준 (기본값 0)
}

// 세션 생성 응답
export interface CreateSessionResponse {
  createdSessionId: number;
}

// 세션 수정 요청
// PATCH /sessions/{sessionId} - 수정하려는 필드만 포함 (부분 수정)
// 응답은 result가 없는 void(ApiSuccessResponse<null>)이므로 별도 응답 타입 없음
export type UpdateSessionRequest = Partial<CreateSessionRequest> & {
  /**
   * 썸네일 삭제 유무.
   * - image 파트가 있으면 서버가 무시하고 교체를 수행하므로, 교체 시에는 보내지 않는다.
   * - image 파트 없이 true면 기존 이미지만 삭제 (썸네일 없음 상태)
   */
  deleteImage?: boolean;
};

// ============================================
// 세션 참여 API 관련 타입
// ============================================

// 세션 참여 Role
export type SessionRole = "HOST" | "PARTICIPANT";

// 세션 참여 요청
export interface JoinSessionRequest {
  goal: string; // 목표 (최대 50자, Required)
  todos: string[]; // 할일 목록 (각 아이템 최대 50자, Required)
}

// 세션 참여 응답
export interface JoinSessionResponse {
  sessionId: number; // 참여한 세션 ID
  memberId: number; // 참여한 멤버(본인) ID
  role: SessionRole; // 해당 세션에서의 본인의 Role
}

// ============================================
// 세션 목표 설정 API 관련 타입
// ============================================

// 세션 목표 설정 요청
// TODO(장근호): 서버 스펙 확정 후 수정 필요
export interface SetGoalRequest {
  goal: string; // 목표 (필수)
}

// 세션 목표 설정 응답
// TODO(장근호): 서버 응답 확정 후 수정 필요
export interface SetGoalResponse {
  goal: string; // 설정된 목표
}

// ============================================
// 세션 Todo 추가 API 관련 타입
// ============================================

// 세션 Todo 추가 요청
// TODO(장근호): 서버 스펙 확정 후 수정 필요
export interface AddTodosRequest {
  todos: string[]; // Todo 내용 목록 (필수)
}

// 세션 Todo 추가 응답
// TODO(장근호): 서버 응답 확정 후 수정 필요
export interface AddTodosResponse {
  todos: ReportTodoItem[]; // 추가된 Todo 목록
}

// ============================================
// 세션 Todo 완료 토글 API 관련 타입
// ============================================

// 세션 Todo 완료 토글 응답
// TODO(장근호): 서버 응답 확정 후 수정 필요
export interface ToggleTodoResponse {
  todoId: string;
  isCompleted: boolean; // 토글 후 완료 상태
}

// ============================================
// 세션 상세 조회 API 관련 타입
// ============================================

/** 백엔드가 한글로 응답하는 세션 상태 문자열 */
export type SessionDetailStatus = "대기" | "진행중" | "진행 중" | "종료";

export function isWaitingStatus(status: SessionDetailStatus): boolean {
  return status === "대기";
}

export function isInProgressStatus(status: SessionDetailStatus): boolean {
  return status === "진행중" || status === "진행 중";
}

export interface SessionDetailResponse {
  sessionId: number;
  category: string; // 한글로 응답됨 (예: "개발")
  title: string;
  hostNickname: string;
  status: SessionDetailStatus;
  currentParticipants: number;
  maxParticipants: number;
  sessionDurationMinutes: number;
  startTime: string;
  imageUrl: string;
  summary: string;
  notice: string;
  requiredAchievementRate?: number; // 최소 달성률 기준 (백엔드 확정 후 수정 예정)
  requiredFocusRate?: number; // 최소 집중도 기준 (백엔드 확정 후 수정 예정)
}

// ============================================
// 대기방 조회 API 관련 타입
// ============================================

// 대기방 Todo 아이템
export interface WaitingRoomTodoItem {
  subtaskId: number;
  content: string;
}

// 대기방 참여자의 Task 정보
export interface WaitingRoomTask {
  taskId: number;
  goal: string;
  todos: WaitingRoomTodoItem[];
}

// 대기방 참여자 정보
export interface WaitingRoomMember {
  memberId: number;
  nickname: string;
  profileImageUrl?: string;
  focusRate: number;
  achievementRate: number;
  role: SessionRole;
  task: WaitingRoomTask | null;
}

// 대기방 응답
export interface WaitingRoomResponse {
  participantCount: number;
  members: WaitingRoomMember[];
}

// ============================================
// 세션 진행 중(in-progress) API 관련 타입
// ============================================

// in-progress Todo 아이템
export interface InProgressTodoItem {
  subtaskId: number;
  content: string;
  isCompleted: boolean;
}

// in-progress 참여자의 Task 정보
export interface InProgressTask {
  taskId: number;
  goal: string;
  todos: InProgressTodoItem[];
}

// in-progress 참여자 상태
export type InProgressMemberStatus = "FOCUSED" | "REST";

// in-progress 참여자 정보
export interface InProgressMember {
  memberId: number;
  nickname: string;
  profileImageUrl?: string;
  role: SessionRole;
  achievementRate: number;
  status: InProgressMemberStatus;
  task: InProgressTask | null;
  /** 누적 집중 시간(초). 백엔드 필드 확정 전이라 선택값이고, 없으면 참여자 카드의 집중 시간 칩을 숨긴다 */
  totalFocusSeconds?: number;
}

// in-progress 응답 (REST + SSE 동일 구조)
export interface InProgressEventData {
  participantCount: number;
  averageAchievementRate: number;
  members: InProgressMember[];
}

// ============================================
// 세션 상태 SSE 관련 타입
// ============================================

// 세션 상태 (SSE에서 사용)
export type SessionStatusType = "WAITING" | "IN_PROGRESS" | "COMPLETED";

// 세션 상태 SSE 이벤트 데이터
export interface SessionStatusEventData {
  status: SessionStatusType;
}

// ============================================
// 세션 리포트 조회 API 관련 타입
// ============================================

// 리포트 내 Todo 아이템
export interface ReportTodoItem {
  todoId: string;
  content: string;
  isCompleted: boolean;
}

// ============================================
// 이모지 관련 공통 타입
// ============================================

export type EmojiType = "HEART" | "STAR" | "THUMBS_UP" | "THUMBS_DOWN";

// 이모지 결과 (멤버별 카운트)
// 리액션 집계 (하트/별/좋아요/싫어요)
export interface ReactionCounts {
  heartCount: number;
  starCount: number;
  thumbsUpCount: number;
  thumbsDownCount: number;
}

export type MemberEmojiResult = ReactionCounts;

// ============================================
// 나의 리포트 조회 API 관련 타입
// ============================================

export interface MyReportTodoItem {
  subtaskId: number;
  content: string;
  isCompleted: boolean;
}

export interface MyReportTask {
  taskId: number;
  goal: string;
  todos: MyReportTodoItem[];
}

export interface MyReportMemberResult {
  memberId: number;
  nickname: string;
  profileImageUrl?: string;
  role: SessionRole;
  focusRate: number;
  totalFocusSeconds: number;
  overallFocusSeconds: number;
  achievementRate: number;
  task: MyReportTask | null;
  emojiResult: MemberEmojiResult;
}

export interface MyReportResponse {
  sessionId: number;
  currentParticipants: number;
  sessionMemberResult: MyReportMemberResult;
}

// ============================================
// 세션 참여자 전체 리포트 조회 API 관련 타입
// ============================================

export interface SessionReportMember {
  memberId: number;
  nickname: string;
  profileImageUrl?: string;
  role: SessionRole;
  goal: string;
  focusRate: number;
  achievementRate: number;
}

export interface SessionReportResponse {
  averageTotalFocusSeconds: number;
  averageOverallSeconds: number;
  averageAchievementRate: number;
  averageFocusRate: number;
  members: SessionReportMember[];
  emojiResult: MemberEmojiResult;
}

// ============================================
// 리액션 API 관련 타입
// ============================================

export interface SendReactionRequest {
  targetMemberId: number;
  emojiType: EmojiType;
}

export interface SendReactionResponse {
  targetMemberId: number;
  emojiType: EmojiType;
  result: string;
}

// ============================================
// 리액션 SSE 이벤트 타입
// ============================================

// 리액션 집계 SSE 이벤트 데이터 (reaction-summary-updated)
// 세션 전체 합계와 요청자 본인이 받은 합계를 함께 내려준다.
export interface ReactionSummaryEventData {
  total: ReactionCounts;
  my: ReactionCounts;
}

// ============================================
// 세션 결과 제출 API 관련 타입
// ============================================

// 세션 결과 제출 요청
export interface SubmitSessionResultRequest {
  totalFocusSeconds: number; // 총 집중 시간 (초)
  overallSeconds: number; // 전체 참여 시간 (초)
}

// 세션 결과 제출 응답
export interface SubmitSessionResultResponse {
  sessionId: number;
}

// ============================================
// 세션 내 상태 토글 API 관련 타입
// ============================================

// 세션 내 상태 토글 응답
export interface ToggleMyStatusResponse {
  currentStatus: InProgressMemberStatus;
}
