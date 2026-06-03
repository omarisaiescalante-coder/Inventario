const codigo = document.getElementById('codigo');
const producto = document.getElementById('producto');
const cantidad = document.getElementById('cantidad');
const precio = document.getElementById('precio');
const categoria = document.getElementById('categoria');

const btnGuardar = document.getElementById('btnGuardar');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnGenerarReportes = document.getElementById('generarreportes');

const tablaProductos = document.getElementById('tablaProductos')
const totalInventario= document.getElementById('totalInventario');

let productos = [];
let indiceEditar = null;

btnGuardar.addEventListener('click', function() {
    if (codigo.value === '' ||
        producto.value === '' || 
        cantidad.value === '' || 
        precio.value === '' || 
        categoria.value === '') {
        alert('Por favor, complete todos los campos.');
        return;
    }

    if(Number(precio.value) <= 0 || Number(cantidad.value) <= 0){
        alert('El precio y la cantidad deben ser mayores a cero.');
        return;
    }

    let nuevoProducto = {
        // Crea un nuevo objeto producto con los valores ingresados
        codigo: codigo.value,
        producto: producto.value,
        cantidad: Number(cantidad.value),
        precio: Number(precio.value),
        categoria: categoria.value
    };

    if (indiceEditar === null) {
        // Si no se está editando, agrega el nuevo producto al array
        productos.push(nuevoProducto);
        // Agrega una los datos al arreglo de productos
    }

    else {
        // Si se está editando, actualiza el producto existente en el array
        productos[indiceEditar] = nuevoProducto;
        indiceEditar = null; // Reinicia el índice de edición
        btnGuardar.textContent = 'Guardar productos'; // Cambia el texto del botón a "Guardar"

        mostrarProductos(); // Actualiza la tabla para reflejar los cambios
        limpiarCampos(); // Limpia los campos después de editar
    }

});

btnGuardar.addEventListener('click', function() {
    mostrarProductos();
});

btnLimpiar.addEventListener('click', function() {
    limpiarFormulario();
});

function mostrarProductos() {
    tablaProductos.innerHTML = ''; // Limpia la tabla antes de mostrar los productos
    let sumaInventario = 0;

    productos.forEach(function(item,index){
        let totalProducto = item.precio * item.cantidad;
        sumaInventario += totalProducto;

        let fila = document.createElement('tr');
        fila.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.codigo}</td>
        <td>${item.producto}</td>
        <td>${item.categoria}</td>
        <td>L. ${item.precio.toFixed(2)}</td>
        <td>${item.cantidad}</td>
        <td>L. ${totalProducto.toFixed(2)}</td>
        <td>
            <button class="btnEditar" onclick="editaProducto(${index})" data-index="${index}">Editar</button>
            <button class="btnEliminar" onclick="eliminarProducto(${index})" data-index="${index}">Eliminar</button>
        </td>
        `;
        tablaProductos.appendChild(fila);
    })

    totalInventario.textContent = sumaInventario.toFixed(2);

}

function editaProducto(index) {
    let item = productos[index];

    codigo.value = item.codigo;
    producto.value = item.producto;
    categoria.value = item.categoria;
    precio.value = item.precio;
    cantidad.value = item.cantidad;

    indiceEditar = index;
    btnGuardar.textContent = "Actualizar producto";


}

function eliminarProducto(index) {
    let confirmar = confirm("¿Está seguro de que desea eliminar este producto?");
    if (confirmar)
    {
        productos.splice(index, 1);
        mostrarProductos();
        limpiarFormulario();
    }
}

function limpiarFormulario() {
    codigo.value = '';
    producto.value = '';
    categoria.value = '';
    precio.value = '';
    cantidad.value = '';
    indiceEditar = null;
    btnGuardar.textContent = "Guardar Producto";
    
}

btnGenerarReportes.addEventListener('click', function() {
    if (productos.length === 0) {
        alert('No hay productos en el inventario para generar un reporte.');
        return;
    }

    if (typeof html2pdf === 'undefined') {
        alert('No se encontró la librería de generación de PDF.');
        return;
    }

    const contenedorTemporal = document.createElement('div');
    contenedorTemporal.style.fontFamily = 'Arial, sans-serif';
    contenedorTemporal.style.padding = '20px';

    const titulo = document.createElement('h1');
    titulo.textContent = 'REPORTE DE INVENTARIO';
    titulo.style.textAlign = 'center';
    titulo.style.color = '#333';
    titulo.style.marginBottom = '10px';

    const fecha = document.createElement('p');
    fecha.textContent = `Fecha: ${new Date().toLocaleDateString('es-ES')}`;
    fecha.style.textAlign = 'center';
    fecha.style.color = '#666';
    fecha.style.marginBottom = '20px';

    const tabla = document.querySelector('table').cloneNode(true);
    const encabezados = tabla.querySelectorAll('th');
    if (encabezados.length > 0 && encabezados[encabezados.length - 1].textContent.trim().toLowerCase() === 'acciones') {
        encabezados[encabezados.length - 1].remove();
    }
    tabla.querySelectorAll('tbody tr').forEach(tr => {
        const celdas = tr.querySelectorAll('td');
        if (celdas.length > 0) {
            celdas[celdas.length - 1].remove();
        }
        tr.querySelectorAll('button').forEach(btn => btn.remove());
    });

    tabla.style.width = '100%';
    tabla.style.borderCollapse = 'collapse';
    tabla.querySelectorAll('th, td').forEach(celda => {
        celda.style.border = '1px solid #ddd';
        celda.style.padding = '8px';
        celda.style.textAlign = 'left';
    });
    tabla.querySelectorAll('th').forEach(th => {
        th.style.backgroundColor = '#4CAF50';
        th.style.color = 'white';
        th.style.fontWeight = 'bold';
    });
    tabla.querySelectorAll('tbody tr:nth-child(odd)').forEach(tr => {
        tr.style.backgroundColor = '#f9f9f9';
    });

    const totalDiv = document.createElement('div');
    totalDiv.style.marginTop = '20px';
    totalDiv.style.textAlign = 'right';
    totalDiv.style.fontSize = '16px';
    totalDiv.style.fontWeight = 'bold';
    totalDiv.innerHTML = `<p>Total del Inventario: L. ${totalInventario.textContent}</p>`;

    contenedorTemporal.appendChild(titulo);
    contenedorTemporal.appendChild(fecha);
    contenedorTemporal.appendChild(tabla);
    contenedorTemporal.appendChild(totalDiv);

    const opciones = {
        margin: 10,
        filename: 'Reporte_Inventario.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'landscape', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opciones).from(contenedorTemporal).save();
});