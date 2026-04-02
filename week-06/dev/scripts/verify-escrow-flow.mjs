import assert from 'node:assert/strict';

import { network } from 'hardhat';
import { keccak256, parseEther, stringToHex } from 'viem';

async function main() {
  const { viem } = await network.connect('hardhatMainnet');
  const publicClient = await viem.getPublicClient();
  const [creator, alpha, beta] = await viem.getWalletClients();

  assert(creator && alpha && beta, 'expected local Hardhat accounts');

  const contract = await viem.deployContract('BlockArenaEscrow');
  const matchKey = keccak256(stringToHex('block-arena-real-flow'));
  const patchHash = keccak256(stringToHex('winner-patch'));
  const artifactCid = 'bafyblockarenarealflow';

  const openHash = await contract.write.openMatch([matchKey, alpha.account.address, beta.account.address], {
    account: creator.account,
    value: parseEther('0.08'),
  });
  await publicClient.waitForTransactionReceipt({ hash: openHash });

  let match = await contract.read.getMatch([matchKey]);
  assert.equal(match.creator.toLowerCase(), creator.account.address.toLowerCase());
  assert.equal(match.alpha.toLowerCase(), alpha.account.address.toLowerCase());
  assert.equal(match.beta.toLowerCase(), beta.account.address.toLowerCase());
  assert.equal(match.pot, parseEther('0.08'));

  const settleHash = await contract.write.settleMatch([matchKey, alpha.account.address, patchHash, artifactCid], {
    account: creator.account,
  });
  await publicClient.waitForTransactionReceipt({ hash: settleHash });

  match = await contract.read.getMatch([matchKey]);
  assert.equal(match.winner.toLowerCase(), alpha.account.address.toLowerCase());
  assert.equal(match.patchHash.toLowerCase(), patchHash.toLowerCase());
  assert.equal(match.artifactCid, artifactCid);

  const claimHash = await contract.write.claim([matchKey], { account: alpha.account });
  await publicClient.waitForTransactionReceipt({ hash: claimHash });

  match = await contract.read.getMatch([matchKey]);
  assert.equal(match.state, 3);
  assert.equal(match.pot, 0n);

  console.log(JSON.stringify({
    contract: contract.address,
    matchKey,
    openHash,
    settleHash,
    claimHash,
    artifactCid,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
