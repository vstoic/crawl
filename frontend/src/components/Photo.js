import React, { useEffect, useState } from "react";

// A photo someone added. If there is none, or its link has died, the snail stands in.
const Photo = ({ src, alt = "", className = "" }) => {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  const secure = src?.replace(/^http:\/\/(?!localhost)/, "https://");
  return (
    <div className={`photo ${className}`}>
      {secure && !broken
        ? <img src={secure} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
        : <img className="photo-none" src="snail_logo.png" alt="" />}
    </div>
  );
};

export default Photo;
