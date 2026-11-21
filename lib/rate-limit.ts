// import { Redis } from "@upstash/redis";
// import { Ratelimit } from "@upstash/ratelimit";

// const redis = Redis.fromEnv();

// export const projectRequestLimiter = new Ratelimit({
//     redis,

//     limiter: Ratelimit.slidingWindow(5, "1 m"),

//     analytics: true,

//     prefix: "ratelimit:project-requests",
// });

// export const joinUsLimiter = new Ratelimit({
//     redis,

//     limiter: Ratelimit.slidingWindow(3, "1 m"),

//     analytics: true,

//     prefix: "ratelimit:join-us",
// });