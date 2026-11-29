// import { NextResponse } from "next/server";

// interface RateLimiter {
//   limit(identifier: string): Promise<{
//     success: boolean;
//     reset: number;
//   }>;
// }

// export async function enforceRateLimit(
//   limiter: RateLimiter,
//   identifier: string
// ) {
//   try {
//     const result = await limiter.limit(identifier);

//     if (!result.success) {
//       const retryAfter = Math.max(
//         1,
//         Math.ceil((result.reset - Date.now()) / 1000)
//       );

//       return NextResponse.json(
//         {
//           success: false,
//           message: "Too many requests. Please try again later.",
//         },
//         {
//           status: 429,
//           headers: {
//             "Retry-After": String(retryAfter),
//           },
//         }
//       );
//     }

//     return null;

//   } catch (error) {
//     console.error("Rate limiter unavailable:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Service temporarily unavailable.",
//       },
//       { status: 503 }
//     );
//   }
// }