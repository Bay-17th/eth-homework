'use client';

import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseAbi } from 'viem';

const CONTRACT_ADDRESS = "0xF9412F66892DC86E8e15B2a0c149d4634E2e16DD";
const IMGBB_API_KEY = "aea2048230007969ff05a482ee2dd001";
const abi = parseAbi([
  "function mintMemorial(string name, string message, string imageUrl) external"
]);

export default function MintSection() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  const { data: hash, writeContract, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isConfirming) setStatusMsg("🚀 블록체인에 영구 기록 중... (잠시만 기다려주세요)");
    if (isConfirmed) setStatusMsg("🎉 NFT 발행 대성공! 이제 아래에서 번호를 검색해보세요!");
    if (writeError) setStatusMsg("❌ 에러 발생: " + writeError.message.split('\n')[0]);
  }, [isConfirming, isConfirmed, writeError]);

  const handleMint = async () => {
    if (!name || !message || !imageFile) {
      alert("이름, 메시지, 사진을 모두 입력해주세요!");
      return;
    }

    try {
      setStatusMsg("⏳ 1단계: 사진 업로드 중...");
      const formData = new FormData();
      formData.append("image", imageFile);

      const imgResponse = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: "POST", body: formData,
      });
      const imgResult = await imgResponse.json();
      if (!imgResult.success) throw new Error("이미지 업로드 실패");
      
      const imageUrl = imgResult.data.url; 

      setStatusMsg("⏳ 2단계: 지갑에서 서명을 완료해주세요!");
      
      writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'mintMemorial',
        args: [name, message, imageUrl],
      });

    } catch (error) {
      console.error(error);
      setStatusMsg("❌ 에러 발생: 사진 업로드 또는 서명이 취소되었습니다.");
    }
  };

  return (
    <div className="space-y-4 text-left border-t pt-6 mt-6">
      <input 
        type="text" 
        placeholder="누구를 추모하시나요?" 
        className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        value={name} onChange={(e) => setName(e.target.value)}
      />
      <textarea 
        placeholder="남기고 싶은 마지막 인사를 적어주세요." 
        rows={4}
        className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        value={message} onChange={(e) => setMessage(e.target.value)}
      />
      <input 
        type="file" 
        accept="image/*"
        className="w-full p-2 border-2 border-dashed rounded-lg bg-gray-50 cursor-pointer"
        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
      />
      <button 
        onClick={handleMint} disabled={isConfirming} 
        className="w-full bg-slate-700 hover:bg-slate-800 text-white font-bold py-3 rounded-lg transition-colors cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
      >
        {isConfirming ? "기록 중..." : "NFT 영구 기록하기 (Mint)"}
      </button>
      {statusMsg && <p className="text-sm font-semibold mt-2 text-blue-600 text-center">{statusMsg}</p>}
    </div>
  );
}