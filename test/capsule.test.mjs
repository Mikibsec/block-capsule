import {test} from 'node:test';
import assert from 'node:assert/strict';
import ganache from 'ganache';
import {BrowserProvider, ContractFactory, id, toUtf8Bytes, ZeroHash} from 'ethers';
import {compile} from '../scripts/build.mjs';

test('commit/reveal enforces timing, authorship, preimages and one-time use', async () => {
  const rpc = ganache.provider({logging: {quiet: true}, wallet: {totalAccounts: 2}});
  try {
    const provider = new BrowserProvider(rpc);
    const author = await provider.getSigner(0), stranger = await provider.getSigner(1);
    const {abi, bytecode} = compile();
    const capsule = await new ContractFactory(abi, bytecode, author).deploy();
    await capsule.waitForDeployment();
    const key = id('first capsule'), salt = id('test-only salt'), message = toUtf8Bytes('hello, future');
    const opensAt = (await provider.getBlock('latest')).timestamp + 60;
    const commitment = await capsule.digest(author.address, key, opensAt, message, salt);
    await assert.rejects(capsule.seal.staticCall(key, ZeroHash, opensAt));
    await assert.rejects(capsule.seal.staticCall(key, commitment, 1));
    await (await capsule.seal(key, commitment, opensAt)).wait();
    await assert.rejects(capsule.seal.staticCall(key, commitment, opensAt));
    await assert.rejects(capsule.reveal.staticCall(key, message, salt));
    await rpc.request({method: 'evm_increaseTime', params: [61]});
    await rpc.request({method: 'evm_mine', params: []});
    await assert.rejects(capsule.connect(stranger).reveal.staticCall(key, message, salt));
    await assert.rejects(capsule.reveal.staticCall(key, toUtf8Bytes('tampered'), salt));
    await assert.rejects(capsule.reveal.staticCall(key, message, ZeroHash));
    await (await capsule.reveal(key, message, salt)).wait();
    assert.equal((await capsule.capsules(author.address, key)).revealed, true);
    await assert.rejects(capsule.reveal.staticCall(key, message, salt));
    assert.notEqual(await capsule.digest(stranger.address, key, opensAt, message, salt), commitment);
  } finally { await rpc.disconnect(); }
});
