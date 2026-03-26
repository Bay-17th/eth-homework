'use client';

import { useState } from 'react';
import { useReadContract } from 'wagmi';
import { parseAbi } from 'viem';

const CONTRACT_ADDRESS = "0xF9412F66892DC86E8e15B2a0c149d4634E2e16DD";
const abi = parseAbi([
  "function getMemorial(uint256 tokenId) external view returns ((string name, string message, string imageUrl, uint256 timestamp))"
]);

export default function GallerySection() {
  const [searchIdInput, setSearchIdInput] = useState("");
  const [queryId, setQueryId] = useState<bigint | undefined>(undefined);

  const { data: memorialData, isError: readError, isLoading: readLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getMemorial',
    args: queryId !== undefined ? [queryId] : undefined,
    query: { enabled: queryId !== undefined }
  });

  const handleSearch = () => {
    if (!searchIdInput) {
      alert("NFT 번호를 입력해주세요!");
      return;
    }
    setQueryId(BigInt(searchIdInput));
  };

  return (
    <div className="mt-10 pt-6 border-t border-dashed border-gray-300">
      <h2 className="text-xl font-bold mb-2 text-slate-700">기억 꺼내보기 📖</h2>
      <p className="text-xs text-gray-500 mb-4">발행된 NFT 번호를 입력해보세요! (보통 첫 발행은 0입니다)</p>
      
      <div className="flex gap-2 mb-4">
        <input 
          type="number" 
          placeholder="NFT 번호 입력 (예: 0)" 
          className="w-full p-3 border rounded-lg focus:outline-none"
          value={searchIdInput} onChange={(e) => setSearchIdInput(e.target.value)}
        />
        <button 
          onClick={handleSearch}
          disabled={readLoading}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
        >
          불러오기
        </button>
      </div>

      {readLoading && <p className="text-gray-500">데이터를 불러오는 중입니다...</p>}
      {readError && <p className="text-red-500 text-sm">없는 번호이거나 오류가 발생했습니다.</p>}

      {memorialData && !readError && !readLoading && (
        <div className="bg-gray-50 p-5 rounded-xl shadow mt-4 text-left">
          <img src={(memorialData as any).imageUrl || (memorialData as any)[2]} alt="추모 사진" className="w-full rounded-lg mb-4 object-cover max-h-64" />
          <h3 className="text-lg font-bold text-slate-800 mb-2">🕊️ {(memorialData as any).name || (memorialData as any)[0]}</h3>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{(memorialData as any).message || (memorialData as any)[1]}</p>
        </div>
      )}
    </div>
  );
}