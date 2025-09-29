/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions/v2/options";
import {onCall} from "firebase-functions/v2/https";
import * as admin from "firebase-admin";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({maxInstances: 10});
admin.initializeApp();
const db = admin.firestore();

// Latest cars for Home
export const getLatestCars = onCall(async () => {
  const snap = await db
    .collection("cars")
    .where("isActive", "==", true)
    .where("availability", "==", "Available")
    .orderBy("listedDate", "desc")
    .limit(8)
    .get();

  return snap.docs.map((d) => ({id: d.id, ...d.data()}));
});

// Cars with filters for Catalog
type GetCarsPayload = {
  page?: number;
  limit?: number;
  make?: string;
  model?: string;
  year?: number | string;
  bodyType?: string;
  condition?: string;
  availability?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
};

export const getCars = onCall(async (request) => {
  const payload: GetCarsPayload = (request.data as GetCarsPayload) || {};

  const page = Number(payload.page ?? 1);
  const limit = Number(payload.limit ?? 12);
  const sortBy = String(payload.sortBy ?? "listedDate");
  const sortOrder = (
    payload.sortOrder === "asc" ? "asc" : "desc"
  ) as FirebaseFirestore.OrderByDirection;

  let ref: FirebaseFirestore.Query = db
    .collection("cars")
    .where("isActive", "==", true);

  if (payload.make) ref = ref.where("make", "==", payload.make);
  if (payload.model) ref = ref.where("model", "==", payload.model);
  if (payload.year) ref = ref.where("year", "==", Number(payload.year));
  if (payload.bodyType) ref = ref.where("bodyType", "==", payload.bodyType);
  if (payload.condition) ref = ref.where("condition", "==", payload.condition);
  if (payload.availability) {
    ref = ref.where("availability", "==", payload.availability);
  }

  ref = ref.orderBy(sortBy, sortOrder);

  const snap = await ref.limit(limit).get();
  const cars = snap.docs.map((d) => ({id: d.id, ...d.data()}));

  return {
    cars,
    pagination: {
      currentPage: page,
      pageSize: limit,
      total: cars.length,
    },
  };
});
