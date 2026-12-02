# Block Capsule

**Leave a fingerprint now. Reveal the message later.**

A small EVM experiment in timestamp-gated message commitments. Seal a hash, wait until an opening timestamp, then reveal the message and salt. Useful for public predictions, delayed announcements, and learning commit/reveal protocols.

Original experimental implementation, not a fork or an audited protocol. No token, fees, deposits, owner role, or upgrade mechanism.

## Run

Requires Node.js 22+ and npm.

```sh
npm ci
npm run build
npm test
```

Build writes `artifacts/BlockCapsule.json`. Tests compile the actual contract and execute it in an in-process EVM. No network wallet or testnet tokens are required for the unit tests. There is no deployed instance supplied with this repository.

## Protocol

1. Choose a unique `bytes32 id`, a future `uint64 opensAt`, and a cryptographically random 32-byte salt. Messages may be at most 4,096 bytes.
2. Compute `digest(author, id, opensAt, message, salt)` on the intended deployment, preferably locally using the exact ABI encoding below. Sending the secret to an RPC provider exposes it to that provider.
3. Call `seal(id, commitment, opensAt)` from the author's wallet.
4. At or after `opensAt`, that same wallet calls `reveal(id, message, salt)`.

```
keccak256(abi.encode(chainId, contractAddress, author, id, opensAt, message, salt))
```

Types are `(uint256,address,address,bytes32,uint64,bytes,bytes32)`. Chain, contract, author, identifier, and timestamp are all bound into the commitment. IDs cannot be reused by the same author. A reveal emits the plaintext in a `Revealed` event and marks the capsule as revealed.

## Boundaries

This gates when a reveal is accepted; it does not encrypt a message or force the author to reveal it. Weak salts permit guessing attacks. A reveal transaction exposes its plaintext before confirmation. Block timestamps are consensus timestamps, not precision clocks. Lost secrets cannot be recovered. The contract never accepts an ordinary ETH deposit and has no withdrawal functionality; do not send funds to it.

## Checks

The integration test covers successful reveal, early reveal, wrong author, wrong message, wrong salt, duplicate IDs, repeat reveals, and invalid seals. These checks are not a security audit.

MIT licensed. Contributions and additional adversarial test cases are welcome.
