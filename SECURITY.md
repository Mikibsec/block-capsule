# Experimental software

The contract is a learning project and has not been independently audited. No production deployment is maintained by this repository.

The pinned npm dependencies are development tools, not contract dependencies. The initial dependency audit reports advisories in the compiler/test stack, including transitive dependencies bundled with Ganache. Passing the contract tests does not resolve those advisories. Run the test environment in isolation, do not expose a test RPC server publicly, and do not supply production keys. This repository's test uses an in-process provider and disposable generated accounts.

Report reproducible contract issues with a minimal test. Do not include private keys or other secrets in reports.
