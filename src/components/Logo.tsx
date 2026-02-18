interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const Logo = ({ size = "md", className = "" }: LogoProps) => {
  const sizeClasses = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className={`flex items-center gap-1 select-none ${className}`}>
      <span className={`logo-hindi ${sizeClasses[size]} leading-none`}>न्याय</span>
      <span className={`logo-english ${sizeClasses[size]} leading-none`}>Flow</span>
    </div>
  );
};

export default Logo;
