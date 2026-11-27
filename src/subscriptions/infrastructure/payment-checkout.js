/** C# does not yet expose the Angular/Java payment-provider contracts. */
export const paymentCheckoutAvailable = import.meta.env.VITE_PAYMENT_CHECKOUT_ENABLED === 'true';
export const demoPaymentsAvailable = import.meta.env.DEV && import.meta.env.VITE_DEMO_PAYMENTS_ENABLED === 'true';
export function validatedCheckoutUrl(value) {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !/(^|\.)mercadopago\.(com|com\.pe|com\.ar|com\.br|cl|com\.mx|com\.co|com\.uy)$/.test(url.hostname))
        throw new Error('Invalid payment provider URL');
    return url.href;
}
