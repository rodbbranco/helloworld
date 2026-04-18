export default function CRTOverlay() {
  return (
    <>
      <div 
        className="fixed inset-0 pointer-events-none z-[9999] opacity-80"
        style={{
          background: "radial-gradient(circle, transparent 50%, rgba(0,0,0,0.55) 100%)"
        }}
      />
      <div 
        className="fixed inset-0 pointer-events-none z-[9999] bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,0,0,0.08)_50%)] bg-[length:100%_4px]"
        style={{ animation: "scanDrift 8s linear infinite" }}
      />
    </>
  );
}
