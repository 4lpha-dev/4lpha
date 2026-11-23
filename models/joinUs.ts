// import mongoose, { InferSchemaType, Model } from "mongoose";

// const joinUsSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true, trim: true },
//     email: { type: String, required: true, trim: true, lowercase: true },
//     phone: { type: String, required: true, trim: true },
//     positions: { type: String, required: true },
//     requestStatus: { type: String, enum: ["received"], default: "received" },
//     yearsOfExp: { type: Number, required: true },
//     city: { type: String, required: true, trim: true },
//     expectedSalary: { type: Number, required: true },
//     graduationYear: { type: Number, required: true },
//     startImmediately : { type: Boolean, required: true },

//   },
//   { timestamps: true, collection: "joinUs" },
// );

// export type joinUsDocument = InferSchemaType<typeof joinUsSchema>;

// export const joinUs =
//   (mongoose.models.joinUs as Model<joinUsDocument>) ||
//   mongoose.model<joinUsDocument>("joinUs", joinUsSchema);



import mongoose, { InferSchemaType, Model } from "mongoose";

const joinUsSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    positions: { type: [String], required: true }, // CHANGED: array
    otherPosition: { type: String, trim: true }, // NEW
    requestStatus: { type: String, enum: ["received"], default: "received" },
    yearsOfExp: { type: Number, required: true },
    city: { type: String, required: true, trim: true },
    expectedSalary: { type: Number, required: true },
    graduationYear: { type: Number, required: true },
    startImmediately: { type: Boolean, required: true },
  },
  { timestamps: true, collection: "joinUs" },
);

export type joinUsDocument = InferSchemaType<typeof joinUsSchema>;

// Dev only: drop the cached model so schema edits apply after hot reload
if (process.env.NODE_ENV !== "production") {
  delete mongoose.models.joinUs;
}

export const joinUs =
  (mongoose.models.joinUs as Model<joinUsDocument>) ||
  mongoose.model<joinUsDocument>("joinUs", joinUsSchema);