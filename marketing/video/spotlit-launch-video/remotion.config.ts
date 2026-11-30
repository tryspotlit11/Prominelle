import { Config } from "@remotion/cli/config";

// Real product screens need crisp frames: PNG in, high-quality H.264 out.
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");
Config.setCrf(14);
Config.setChromiumOpenGlRenderer("angle");
Config.setOverwriteOutput(true);
