import type { User } from "@clerk/backend";

export function getUserEmail(user: User): string | undefined {
  const primary = user.emailAddresses.find(
    (address) => address.id === user.primaryEmailAddressId,
  );
  return primary?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
}
