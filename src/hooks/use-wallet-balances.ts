import { useAccount, useBalance } from "wagmi";
import { mainnet } from "wagmi/chains";
import { useMemo } from "react";

export interface WalletTokenBalance {
  symbol: string;
  name: string;
  balance: string;
  balanceFormatted: number;
  chain: string;
  decimals: number;
}

export function useWalletBalances() {
  const { address, isConnected, chain } = useAccount();

  // Fetch native ETH balance on mainnet
  const { data: ethBalance, isLoading: ethLoading } = useBalance({
    address,
    chainId: mainnet.id,
    query: { enabled: isConnected },
  });

  const balances = useMemo((): WalletTokenBalance[] => {
    if (!isConnected || !ethBalance) return [];
    const formatted = Number(ethBalance.value) / Math.pow(10, ethBalance.decimals);
    return [
      {
        symbol: ethBalance.symbol,
        name: "Ethereum",
        balance: ethBalance.value.toString(),
        balanceFormatted: formatted,
        chain: "Ethereum",
        decimals: ethBalance.decimals,
      },
    ];
  }, [isConnected, ethBalance]);

  return {
    address,
    isConnected,
    chain,
    balances,
    isLoading: ethLoading,
  };
}
