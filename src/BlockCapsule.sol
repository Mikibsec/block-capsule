// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @notice Timestamp-gated, author-bound commitments. Does not store funds.
/// @dev Reveals are voluntary; this is not time-lock encryption.
contract BlockCapsule {
    struct Capsule {
        bytes32 commitment;
        uint64 opensAt;
        bool revealed;
    }

    mapping(address => mapping(bytes32 => Capsule)) public capsules;
    error AlreadySealed();
    error InvalidSeal();
    error NotReady();
    error InvalidReveal();
    event Sealed(address indexed author, bytes32 indexed id, bytes32 commitment, uint64 opensAt);
    event Revealed(address indexed author, bytes32 indexed id, bytes message);

    function digest(address author, bytes32 id, uint64 opensAt, bytes calldata message, bytes32 salt)
        public view returns (bytes32)
    {
        return keccak256(abi.encode(block.chainid, address(this), author, id, opensAt, message, salt));
    }

    function seal(bytes32 id, bytes32 commitment, uint64 opensAt) external {
        if (capsules[msg.sender][id].commitment != bytes32(0)) revert AlreadySealed();
        if (commitment == bytes32(0) || opensAt <= block.timestamp) revert InvalidSeal();
        capsules[msg.sender][id] = Capsule(commitment, opensAt, false);
        emit Sealed(msg.sender, id, commitment, opensAt);
    }

    function reveal(bytes32 id, bytes calldata message, bytes32 salt) external {
        Capsule storage capsule = capsules[msg.sender][id];
        if (capsule.commitment == bytes32(0) || capsule.revealed) revert InvalidReveal();
        if (block.timestamp < capsule.opensAt) revert NotReady();
        if (message.length > 4096 || digest(msg.sender, id, capsule.opensAt, message, salt) != capsule.commitment) {
            revert InvalidReveal();
        }
        capsule.revealed = true;
        emit Revealed(msg.sender, id, message);
    }
}
