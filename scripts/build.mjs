import solc from 'solc';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export function compile() {
  const source = readFileSync(new URL('../src/BlockCapsule.sol', import.meta.url), 'utf8');
  const output = JSON.parse(solc.compile(JSON.stringify({
    language: 'Solidity', sources: {'BlockCapsule.sol': {content: source}},
    settings: {evmVersion: 'shanghai', optimizer: {enabled: true, runs: 200},
      outputSelection: {'*': {'*': ['abi', 'evm.bytecode.object']}}}
  })));
  const errors = (output.errors ?? []).filter(e => e.severity === 'error');
  if (errors.length) throw new Error(errors.map(e => e.formattedMessage).join('\n'));
  const contract = output.contracts['BlockCapsule.sol'].BlockCapsule;
  return {abi: contract.abi, bytecode: `0x${contract.evm.bytecode.object}`};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync('artifacts', {recursive: true});
  writeFileSync('artifacts/BlockCapsule.json', JSON.stringify(compile(), null, 2) + '\n');
  console.log('Compiled BlockCapsule (Shanghai EVM).');
}
