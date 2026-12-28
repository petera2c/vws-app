import type { Request, Response } from "../firebaseTypes";

const subscribeToPlan = async (req: Request, res: Response) => {
  return res.status(503).send({
    message: "Subscriptions are unavailable right now.",
    success: false,
  });
};

module.exports = { subscribeToPlan };
