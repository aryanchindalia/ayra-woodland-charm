import tmLogo from "@/assets/trademark1.png";

type TrademarkMarkProps = {
  className?: string;
};

const TrademarkMark = ({ className = "" }: TrademarkMarkProps) => {
  return (
    <img
      src={tmLogo}
      alt=""
      aria-hidden="true"
      className={`inline-block w-[0.5em] h-[0.5em] align-super ml-0.5 ${className}`.trim()}
    />
  );
};

export default TrademarkMark;
