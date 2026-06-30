var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var DataSource = require('typeorm').DataSource;
var ds = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'auth_platform',
});
var data = {
    categories: [
        { name: 'Sándwiches Clásicos', slug: 'sandwiches-clasicos' },
        { name: 'Acompañantes', slug: 'acompanantes' },
        { name: 'Ensaladas', slug: 'ensaladas' },
        { name: 'Adicional', slug: 'adicional' },
        { name: 'Tríples o Abocados', slug: 'triples-abocados' },
        { name: 'Combitos', slug: 'combitos' },
        { name: 'Helados', slug: 'helados' },
        { name: 'Jugos Clásicos', slug: 'jugos-clasicos' },
        { name: 'Batidos', slug: 'batidos' },
        { name: 'Dúos Jugos Mixtos', slug: 'duos-jugos-mixtos' },
        { name: 'Bebidas Calientes', slug: 'bebidas-calientes' }
    ],
    products: {
        'Sándwiches Clásicos': [
            { name: 'Pollo', price: 4.00 },
            { name: 'Pollo + Palta', price: 4.00 },
            { name: 'Huevo + Plátano Frito', price: 4.00 },
            { name: 'Chorizo + Papas al hilo', price: 4.00 },
            { name: 'Hot Dog + Papas al hilo', price: 4.00 },
            { name: 'Queso + Plátano', price: 4.00 },
            { name: 'Palta', price: 2.00 },
            { name: 'Puro Queso', price: 3.00 },
            { name: 'Mermelada', price: 2.00 },
            { name: 'Mantequilla', price: 2.00 },
            { name: 'Jamón', price: 2.00 },
            { name: 'Tortilla de Pollo', price: 4.00 },
            { name: 'Tortilla de Chorizo', price: 4.00 },
            { name: 'Tortilla de Hot Dog', price: 4.00 }
        ],
        'Acompañantes': [
            { name: 'Tequeños Mixtos (07 unidades)', description: 'Rellenos de jamón y queso.', price: 10.00 },
            { name: 'Tamalitos', price: 1.50 },
            { name: 'Humitas', price: 2.00 },
            { name: 'Tostadas con Mantequilla (04 unidades)', price: 4.00 },
            { name: 'Queque', price: 2.00 }
        ],
        'Ensaladas': [
            { name: 'Clásica', price: 10.00 },
            { name: 'Especial', price: 12.00 }
        ],
        'Adicional': [
            { name: '01 bola de helado', price: 2.00 }
        ],
        'Tríples o Abocados': [
            { name: 'Pobre', description: 'Huevo frito, plátano frito, jamón y queso.', price: 12.00 },
            { name: 'Hawaiano', description: 'Pollo, piña, queso y jamón.', price: 10.00 },
            { name: 'Tropical', description: 'Pollo, jamón, queso y durazno.', price: 10.00 },
            { name: 'Clásico', description: 'Pollo, palta y huevo frito.', price: 12.00 },
            { name: 'Saludable', description: 'Pollo, palta, tomate y huevo sancochado.', price: 12.00 }
        ],
        'Combitos': [
            { name: 'Combito 1', description: '01 humita, huevo revuelto, plátano frito y una taza de café.', price: 8.00 },
            { name: 'Combito 2', description: '01 tamalito, huevo revuelto con jamón y un vaso de papaya.', price: 8.00 },
            { name: 'Combito 3', description: '02 tostadas, palta, huevo revuelto y piña.', price: 8.00 },
            { name: 'Combito 4', description: '05 patacones, cecina, salsa de palta y vaso de maracuyá.', price: 12.00 },
            { name: 'Combito 5', description: 'Plátanos fritos, queso rayado y una taza de milo.', price: 8.00 }
        ],
        'Helados': [
            { name: '01 Bolita', price: 3.00 },
            { name: '02 Bolas + Topping', price: 7.00 },
            { name: 'Banana Split', price: 13.00 },
            { name: 'Copa Tropical', price: 12.00 }
        ],
        'Jugos Clásicos': [
            { name: 'Piña', price: 6.00 },
            { name: 'Manzana', price: 6.00 },
            { name: 'Melón', price: 6.00 },
            { name: 'Papaya', price: 5.00 },
            { name: 'Surtido', price: 5.00 }
        ],
        'Batidos': [
            { name: 'Surtido', price: 6.00 },
            { name: 'Fresa', price: 10.00 },
            { name: 'Lúcuma', price: 12.00 },
            { name: 'Arándano', price: 14.00 },
            { name: 'Mango', price: 9.00 },
            { name: 'Plátano', price: 7.00 },
            { name: 'Especial', price: 10.00 },
            { name: 'Banana Proteica', price: 10.00 },
            { name: 'Energético', price: 9.00 },
            { name: 'Fresalú', price: 11.00 },
            { name: 'Durazno', price: 12.00 },
            { name: 'Papaya', price: 7.00 }
        ],
        'Dúos Jugos Mixtos': [
            { name: 'Manzana / Lúcuma', price: 7.00 },
            { name: 'Piña / Naranja', price: 10.00 },
            { name: 'Maracumango', price: 8.00 },
            { name: 'Fresa / Piña', price: 9.00 },
            { name: 'Maracuyá / Piña', price: 8.00 },
            { name: 'Melón / Papaya', price: 7.00 },
            { name: 'Manzana / Piña', price: 6.00 },
            { name: 'Mango / Piña', price: 8.00 }
        ],
        'Bebidas Calientes': [
            { name: 'Chocolate caliente', price: 5.00 },
            { name: 'Chocolate / leche', price: 6.00 },
            { name: 'Café', price: 4.00 },
            { name: 'Café con leche', price: 5.00 },
            { name: 'Infusiones: Anís, Manzanilla, Hierba luisa', price: 3.00 },
            { name: 'Milo con leche', price: 6.00 }
        ]
    }
};
function insertData() {
    return __awaiter(this, void 0, void 0, function () {
        var companyInsert, companyId, _i, _a, cat, catInsert, catId, products, _b, products_1, prod;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, ds.initialize()];
                case 1:
                    _c.sent();
                    console.log('DB connected');
                    return [4 /*yield*/, ds.query("INSERT INTO companies (name, \"legal_name\", status) VALUES ('JUGUERÍA SINAÍ', 'JUGUERIA SINAI EIRL', 'ACTIVE') RETURNING id")];
                case 2:
                    companyInsert = _c.sent();
                    companyId = companyInsert[0].id;
                    console.log('Created Company ID:', companyId);
                    _i = 0, _a = data.categories;
                    _c.label = 3;
                case 3:
                    if (!(_i < _a.length)) return [3 /*break*/, 9];
                    cat = _a[_i];
                    return [4 /*yield*/, ds.query("INSERT INTO categories (\"companyId\", name, slug, \"isActive\", description) VALUES ($1, $2, $3, true, '') RETURNING id", [companyId, cat.name, cat.slug + '-' + companyId])];
                case 4:
                    catInsert = _c.sent();
                    catId = catInsert[0].id;
                    products = data.products[cat.name] || [];
                    _b = 0, products_1 = products;
                    _c.label = 5;
                case 5:
                    if (!(_b < products_1.length)) return [3 /*break*/, 8];
                    prod = products_1[_b];
                    return [4 /*yield*/, ds.query("INSERT INTO products (\"companyId\", \"categoryId\", name, slug, description, price, stock, is_active) VALUES ($1, $2, $3, $4, $5, $6, $7, true)", [companyId, catId, prod.name, prod.name.toLowerCase().replace(/ /g, '-').replace(/\//g, '') + '-' + cat.slug + '-' + companyId, prod.description || '', prod.price, 999])];
                case 6:
                    _c.sent();
                    _c.label = 7;
                case 7:
                    _b++;
                    return [3 /*break*/, 5];
                case 8:
                    _i++;
                    return [3 /*break*/, 3];
                case 9:
                    console.log('Data insertion complete');
                    process.exit(0);
                    return [2 /*return*/];
            }
        });
    });
}
insertData().catch(function (err) {
    console.error(err);
    process.exit(1);
});
