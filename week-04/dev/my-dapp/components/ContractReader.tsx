'use client'
import { useReadContract } from 'wagmi'

const counterAbi = [
    {
        type: 'function',
        name: 'getCount',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }],
        stateMutability: 'view',
    },
] as const;

type Props = {
    contractAddress:`0x${string}`;
}

export function ContractReader({contractAddress}:Props){
    const {data , isLoading , error} = useReadContract({
        address:contractAddress,
        abi:counterAbi,
        functionName:'getCount',
        query:{
            refetchInterval:2_000,
        }
    });
    if (isLoading) return <div>로딩중....</div>
    if (error) return <div>에러 발생: {error.message}</div>

    return (
        <div className="mt-6 p-4 border rounded">
            <h2 className='font-semibold mb-2'>Counter</h2>
            <p>Count: {data?.toString()}</p>
        </div>
    )
}
