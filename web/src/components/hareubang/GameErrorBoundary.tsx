"use client";

// 3D 모델을 못 불러오거나 그리다가 고장 나면 화면 전체가 죽지 않고 안내를 보여 줍니다.
// 오류를 잡는 경계는 React 에서 아직 class 로만 만들 수 있습니다.
import { Component, type ReactNode } from "react";
import { ErrorState } from "@/components/States";

export class GameErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <ErrorState
          title="3D 화면을 열지 못했어요"
          hint="모델 파일(web/public/models)이 있는지 확인하고 다시 시도해 주세요."
          onRetry={() => window.location.reload()}
        />
      );
    }
    return this.props.children;
  }
}
