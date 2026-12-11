// Validate item prices and submit the checkout total.
/** @param {{ price: number, quantity?: number }[]} items */
export async function checkout(items, gateway) {
  const taxRate = 0.08;
  let total = 0;

  for (const { price, quantity = 1 } of items) {
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Invalid price: ${price}`);
    }
    total += price * quantity;
  }

  const receipt = await gateway.charge(total * (1 + taxRate));
  // A pending receipt can be resolved by a later status request.
  return receipt?.id ?? 'pending';
}
