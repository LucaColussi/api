function isObject(value: any) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function merge(obj1: any, obj2: any) {
    for (const key in obj2) {
        if (key in obj1) {
            const val1 = obj1[key];
            const val2 = obj2[key];

            if (Array.isArray(val1)) {
                if (Array.isArray(val2)) obj1[key].push(...val2);
                else obj1[key].push(val2);
            } else if (isObject(val1) && isObject(val2)) {
                merge(val1, val2);
            } else {
                if (Array.isArray(val2)) obj1[key] = [val1, ...val2];
                else obj1[key] = [val1, val2];
            }
        } else {
            obj1[key] = obj2[key];
        }
    }
}

export function getObj(data: {[k: string]: any}, type: object) {

    const obj: {[k: string]: any} = {};
    console.log('data:', data, 'type:', type);
    // @ts-ignore
    for (const key of type) {
        // @ts-ignore
        console.log(`type[${key}]: ${type[key]}`);
        console.log(`data[${key}]: ${data[key]}`);
        obj[key] = data[key];
    }
    return obj;
}
