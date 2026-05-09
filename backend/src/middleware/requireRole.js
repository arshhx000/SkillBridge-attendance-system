const {
  ClerkExpressRequireAuth,
} = require(
  "@clerk/clerk-sdk-node"
);

const prisma =
  require("../prisma");

const requireRole =
  (...roles) => {

    return [

      ClerkExpressRequireAuth(),

      async (
        req,
        res,
        next
      ) => {

        try {

          const clerkUserId =
            req.auth.userId;

          const user =
            await prisma.user.findUnique({

              where: {
                clerkUserId:
                  clerkUserId,
              },
            });

          if (!user) {

            return res
              .status(404)
              .json({
                message:
                  "User not found",
              });
          }

          if (
            !roles.includes(
              user.role
            )
          ) {

            return res
              .status(403)
              .json({
                message:
                  "Forbidden",
              });
          }

          req.user = user;

          next();

        } catch (error) {

          console.log(error);

          return res
            .status(500)
            .json({
              message:
                "Server Error",
            });
        }
      },
    ];
  };

module.exports = requireRole;
