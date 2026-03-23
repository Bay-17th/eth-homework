import { BaseError } from 'viem';

export const getErrorMessage = (error: Error | null) => {
    if (!error) return null;
    if (error instanceof BaseError) {
      return error.shortMessage || "트랜잭션 실행 중 오류가 발생했습니다.";
    }
    return error.message;
};
