
import './App.css'
import {useState} from "react";
import CreateProductForm from "./CreateProductForm.tsx";
import ProductCard from "./ProductCard.tsx";

export interface Product {
    productId: string;
    productName: string;
    availableQuantity: number;
    reservedQuantity: number;
    warehouseId: number;
}

export interface CreateProductPayload {
    productName: string;
    quantity: number;
    warehouseId: number;
}


function App() {

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("http://localhost:8080/inventory/getAll");
            if (!res.ok) throw new Error(`Error ${res.status}`);
            const data: Product[] = await res.json();
            setProducts(data);
        } catch (err: any) {
            setError(err.message ?? "Failed to fetch products");
        } finally {
            setLoading(false);
        }
    };

    const createProduct = async (payload: CreateProductPayload) => {
        setCreating(true);
        setError(null);
        try {
            const res = await fetch(`http://localhost:8080/inventory/create`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error(`Error ${res.status}`);
            await fetchProducts();
            setShowForm(false);
        } catch (err: any) {
            setError(err.message ?? "Failed to create product");
        } finally {
            setCreating(false);
        }
    };


    return (
        <div className="min-h-screen bg-background px-4 py-10">
            <div className="mx-auto max-w-3xl space-y-6">
                <h1 className="text-3xl font-bold text-foreground">Inventory</h1>

                <div className="flex gap-3">
                    <button onClick={fetchProducts} disabled={loading}>
                        {loading ? "Loading…" : "Fetch Products"}
                    </button>
                    <button onClick={() => setShowForm((v) => !v)}>
                        {showForm ? "Cancel" : "New Product"}
                    </button>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}

                {showForm && <CreateProductForm onSubmit={createProduct} loading={creating}/>}

                {products.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {products.map((p) => (
                            <ProductCard key={p.productId} product={p}/>
                        ))}
                    </div>
                )}
            </div>
        </div>

    )


}
export default App
