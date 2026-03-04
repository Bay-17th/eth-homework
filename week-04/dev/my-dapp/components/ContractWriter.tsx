'use client'
import { getContractAddress } from 'viem';
import { useWriteContract , useWaitForTransactionReceipt } from 'wagmi';

const counterAbi = [
    {
        type: 'function',
        name: 'increment',
        inputs: [],
        stateMutability:'nonpayable',
        outputs:[]
    },  {
        type: 'function',
        name: 'decrement',
        inputs: [],
        stateMutability:'nonpayable',
        outputs:[]
    },  {
        type: 'function',
        name: 'reset',
        inputs: [],
        stateMutability:'nonpayable',
        outputs:[]
    }
] as const;
type Props = {
    contractAddress:`0x${string}`;
}

export function ContractWriter({contractAddress}:Props){
    const {data:hash,isPending,error,writeContract} = useWriteContract();
    const {isLoading:isConfirming,isSuccess} = useWaitForTransactionReceipt({hash});
    const handleWrite = (functionName: 'increment'|'decrement'|'reset') =>{
        writeContract({
            address:contractAddress,
            abi:counterAbi,
            functionName,
        });
    }
    return (
        <div className='mt-6 p-4 border rounded space-y-3'>
            <h2 className='font-semibold'>Counter Controls</h2>
            <div className='flex gap-2'>
                <button onClick={()=>handleWrite('increment')} disabled={isPending} className = "px-3 py-1 border rounded">Increasement</button>
                <button onClick={()=>handleWrite('decrement')} disabled={isPending} className = "px-3 py-1 border rounded">Decreasement</button>
                <button onClick={()=>handleWrite('reset')} disabled={isPending} className = "px-3 py-1 border rounded">Reset</button>
            </div>
            {isPending && <div>지갑 서명 대기 중 ...</div>}
            {isConfirming && <div>트랜잭션 확정 대기 중...</div>}
            {isSuccess && <div>처리 성공</div>}
            {error && <div>에러 발생</div>}
            {hash && (<div className="text-sm break-all">Tx Hash:{hash}</div>)}
        </div>
    )
    
}