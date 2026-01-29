// Global state for video loop tracking
export const videoLoopState = {
  loopCount: 0,
  incrementLoop: () => {
    videoLoopState.loopCount += 1;
    console.log(`Video loop count: ${videoLoopState.loopCount}`);
  },
  getLoopCount: () => videoLoopState.loopCount,
  resetLoopCount: () => {
    videoLoopState.loopCount = 0;
  },
};
