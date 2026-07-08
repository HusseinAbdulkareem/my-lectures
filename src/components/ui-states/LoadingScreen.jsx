import React from "react";
import { PropagateLoader } from "react-spinners";

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="text-center">
        <PropagateLoader
          color="hsl(var(--primary))"
          loading={true}
          size={25}
          speedMultiplier={1.5}
        />
        <p className="text-foreground mt-8 text-xl font-medium">
          انتظر بعض الدقائق
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;
