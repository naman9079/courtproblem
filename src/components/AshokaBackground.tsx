import ashokaImg from "@/assets/ashoka-stambh.png";

const AshokaBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 flex items-center justify-center">
      <img
        src={ashokaImg}
        alt=""
        aria-hidden="true"
        className="w-[500px] h-auto opacity-[0.05] dark:opacity-[0.03] select-none"
        style={{
          animation: "float-stambh 20s ease-in-out infinite",
          filter: "grayscale(100%)",
        }}
      />
    </div>
  );
};

export default AshokaBackground;
