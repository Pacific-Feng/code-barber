// Invoice lifecycle events. Handlers are looked up by name: dispatch('refund', ...) calls onRefund.
const handlers = {
    onCreate(invoice) {
        return { ...invoice, status: 'open' };
    },
    onPay(invoice) {
        return { ...invoice, status: 'paid' };
    },
    onRefund(invoice) {
        return { ...invoice, status: 'refunded' };
    },
};

function dispatch(event, invoice) {
    const name = 'on' + event.charAt(0).toUpperCase() + event.slice(1);
    const handler = handlers[name];
    if (!handler) {
        throw new Error('Unknown event: ' + event);
    }
    return handler(invoice);
}

module.exports = { dispatch };
