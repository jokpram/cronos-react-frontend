import { create } from 'zustand';

interface Product {
    id: string;
    title: string;
    price: number;
    images: string[];
}

interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    items: CartItem[];
    addItem: (product: Product) => void;
    removeItem: (id: string) => void;
    clearCart: () => void;
    total: number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    addItem: (product) => {
        const existing = get().items.find(i => i.id === product.id);
        if (existing) {
            set({ items: get().items.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
            set({ items: [...get().items, { ...product, quantity: 1 }] });
        }
    },
    removeItem: (id) => set({ items: get().items.filter(i => i.id !== id) }),
    clearCart: () => set({ items: [] }),
    get total() {
        return get().items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    }
}));
