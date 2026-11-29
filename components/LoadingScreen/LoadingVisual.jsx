import Image from "next/image";

export default function LoadingVisual() {
  return (
    <div className="loader-content">
      <div className="loader">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="loader-box"
            style={{
              "--i": i,
              "--inset": `${48 - i * 4}%`,
            }}
          >
            {i === 1 && (
              <div className="loader-logo">
                <Image
                  src="/Images/4lpha-logo.svg"
                  alt="4LPHA"
                  width={512}
                  height={512}
                  priority
                  draggable={false}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="loader-caption">
        <span>ENGINEERING DIGITAL EXCELLENCE</span>
        <p>INITIALIZING EXPERIENCE...</p>
      </div>
    </div>
  );
}
