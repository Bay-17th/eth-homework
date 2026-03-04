'use client'
import { usePublicClient } from 'wagmi'
import { useState, useEffect, useRef } from 'react'

const counterAbi = [
    {   type:'event',
        name:'CountChanged',
        inputs:[{name:'newCount',type:'uint256',indexed:false}]
    }
] as const

type Props = {
    contractAddress:`0x${string}`;
}

export function EventListener({contractAddress}:Props){
    const [events,setEvents] = useState<string[]>([]);
    const publicClient = usePublicClient();
    const lastBlockRef = useRef<bigint>();

    useEffect(()=>{
        if(!publicClient) return;

        // 과거 이벤트 로드
        const loadPastEvents = async ()=>{
            try {
                const currentBlock = await publicClient.getBlockNumber();
                const fromBlock = currentBlock > 9n ? currentBlock - 9n : 0n;
                const logs = await publicClient.getContractEvents({
                    address: contractAddress,
                    abi: counterAbi,
                    eventName:'CountChanged',
                    fromBlock,
                    toBlock: currentBlock,
                });
                if(logs.length > 0){
                    const pastEvents = logs.map((log)=>`Count -> ${log.args.newCount}`).reverse();
                    setEvents(pastEvents);
                }
                lastBlockRef.current = currentBlock;
            } catch(e){
                console.error('Past events error:', e);
            }
        };
        loadPastEvents();

        const poll = async ()=>{
            try {
                const currentBlock = await publicClient.getBlockNumber();
                if(!lastBlockRef.current){
                    lastBlockRef.current = currentBlock;
                    return;
                }
                if(currentBlock <= lastBlockRef.current) return;

                const logs = await publicClient.getContractEvents({
                    address: contractAddress,
                    abi: counterAbi,
                    eventName:'CountChanged',
                    fromBlock: lastBlockRef.current + 1n,
                    toBlock: currentBlock,
                });

                if(logs.length > 0){
                    const newEvents = logs.map((log)=>`Count -> ${log.args.newCount}`);
                    setEvents((prev)=>[...newEvents,...prev]);
                }
                lastBlockRef.current = currentBlock;
            } catch(e){
                console.error('Poll error:', e);
            }
        };

        const interval = setInterval(poll, 4_000);
        return ()=> clearInterval(interval);
    },[publicClient, contractAddress]);

    return(
        <div className='mt-6 p-4 border rounded'>
            <h2 className="font-semibold mb-2">Event Logs</h2>
            {events.length===0?(
                <p>이벤트 대기중</p>
            ):(<ul className='text-sm space-y-1'>
                {events.map((e,i)=><li key={i}>{e}</li>)}
            </ul>)}
        </div>
    )
}
