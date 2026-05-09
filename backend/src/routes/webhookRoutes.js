const express = require("express");

const { Webhook } = require("svix");

const prisma =
  require("../prisma");

const router = express.Router();

router.get("/clerk", (req, res) => {
  res.json({ message: "Clerk webhook endpoint active" });
});

router.post(
  "/clerk",

  express.raw({
    type: "application/json",
  }),

  async (req, res) => {

    try {

      const payload = req.body;

      const headers = req.headers;

      const wh = new Webhook(
        process.env.CLERK_WEBHOOK_SECRET
      );

      const evt = wh.verify(payload, {
        "svix-id":
          headers["svix-id"],

        "svix-timestamp":
          headers["svix-timestamp"],

        "svix-signature":
          headers["svix-signature"],
      });

      const eventType = evt.type;

      if (
        eventType === "user.created"
      ) {

        const userData = evt.data;

        const role =
          userData.public_metadata
            ?.role || "STUDENT";

        await prisma.user.create({

          data: {

            clerkUserId:
              userData.id,

            name:
              `${userData.first_name || ""} ${userData.last_name || ""}`,

            email:
              userData.email_addresses?.[0]?.email_address ||
              `${userData.id}@placeholder.local`,

            role: String(role).toUpperCase(),

            institutionId: null,
          },
        });

        console.log(
          "User synced to DB"
        );
      }

      return res.status(200).json({
        success: true,
      });

    } catch (error) {

      console.log(error);

      return res.status(400).json({
        success: false,
      });
    }
  }
);

module.exports = router;
