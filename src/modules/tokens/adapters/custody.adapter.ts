/**
 * Custody / chain adapter boundary.
 * Swap InternalCustodyAdapter for Fireblocks, Anchorage, or an ERC-3643
 * on-chain identity registry without changing token mint/transfer services.
 */
export interface MintInstruction {
  tokenClassId: string;
  toAddress: string;
  quantity: string;
  network: string;
}

export interface TransferInstruction {
  tokenClassId: string;
  fromAddress: string;
  toAddress: string;
  quantity: string;
  network: string;
}

export interface CustodyAdapter {
  mint(instruction: MintInstruction): Promise<{ txHash: string }>;
  transfer(instruction: TransferInstruction): Promise<{ txHash: string }>;
}

export class InternalCustodyAdapter implements CustodyAdapter {
  async mint(instruction: MintInstruction) {
    return { txHash: `offchain-mint:${instruction.tokenClassId}` };
  }

  async transfer(instruction: TransferInstruction) {
    return { txHash: `offchain-transfer:${instruction.tokenClassId}` };
  }
}
