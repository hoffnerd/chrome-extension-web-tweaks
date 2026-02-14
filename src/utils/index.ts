// Types-----------------------------------------------------------------------------
// Packages -------------------------------------------------------------------------
// Components -----------------------------------------------------------------------
// Data -----------------------------------------------------------------------------
// Other ----------------------------------------------------------------------------



//______________________________________________________________________________________
// ===== Types =====

type SanitizeStringOptions = {

    /** optional string, default is `null`. Specifies the special case of the string we are dealing with. */
    specialty: "email" | "int" | "float" | "date" | "datetime" | null; 

    /** optional number, default is `1`. Specifies the number of spaces that should be allowed in the string. */
    spacesAllowed: 0 | 1; 
}

type ToStringComparisonOptions = {
    debug: boolean;
    isCaseSensitive: boolean;
    shouldAllFalsyValuesMatch: boolean;
    shouldRunToCamelCase: boolean;
} & SanitizeStringOptions

type GetIsIncludedOptions = {
    keys?: unknown;
    shouldReturnFound: boolean;
    shouldRunToStringComparison: boolean;
} & ToStringComparisonOptions;



//______________________________________________________________________________________
// ===== True Constants =====

const DEFAULT_OPTIONS_FOR_sanitizeString = {
    specialty: null,
    spacesAllowed: 1,
} satisfies SanitizeStringOptions;

const DEFAULT_OPTIONS_FOR_toStringComparison = {
    debug: false,
    isCaseSensitive:false, 
    shouldRunToCamelCase: false,
    shouldAllFalsyValuesMatch: false,
    ...DEFAULT_OPTIONS_FOR_sanitizeString,
} satisfies ToStringComparisonOptions;

const DEFAULT_OPTIONS_FOR_getIsIncluded = {
    shouldReturnFound: false,
    shouldRunToStringComparison: true,
    ...DEFAULT_OPTIONS_FOR_toStringComparison,
} satisfies GetIsIncludedOptions;



//______________________________________________________________________________________
// ===== Functions =====

/**
 * Takes a number of milliseconds as input and returns a promise that resolves after the specified time has elapsed. Mostly used for testing purposes.
 * @param milliseconds - int, represents the number of milliseconds for which the function will pause execution before resolving the promise.
 */
export const sleep = (milliseconds: number) => new Promise((r) => setTimeout(r, (milliseconds)));


// function createEnumGuard<
//      const T extends readonly (string | number | symbol)[]
// >(values: T) {
//     const valueSet = new Set(values);

//     return (value: unknown): value is T[number] => {
//         return valueSet.has(value as T[number]);
//     };
// }
// function isStatus(x: string): x is Status {
//   return ["success", "error", "loading"].includes(x as any);
// }
// const isStatus = createEnumGuard(["success", "error", "loading"] as const);

/**
 * Checks if a given value is an array and has a length greater than a specified value, also type guards the array.
 * @param array - any type, variable that you want to check if it is an array.
 * @param lengthToCheckFor - optional int, default is `0`. Specifies the minimum length that the array should have in order for the function to return `true`.
 * @param exactLength - optional boolean, default is `false`. Determines whether the length of the array should be exactly equal to the specified `lengthToCheckFor` value.
 */
export const getIsArray = <T>(array: T | Array<T>, lengthToCheckFor = 0, exactLength = false): array is Array<T> => {
    if(!(array && Array.isArray(array))) return false;
    if(exactLength) return array.length === lengthToCheckFor;
    return array.length > lengthToCheckFor;
}

/**
 * Checks if a given object is a valid object and optionally checks if it has specific keys.
 * - Total Overloads Available: 3
 * - Overload is determined by how many parameters you pass into this function.
 * - Overload #1 and #3 returns boolean and type guards the object as a valid object if true.
 * - Overload #2 returns boolean and type guards the object as a valid object and validates keys given if true.
 * - All Usage Examples:
 * ```
 * getIsObject(item) // Simple check like we used to do with `isObj`
 * getIsObject<{ id: number, a?: string }>(item, ["a"]) // Object check with keys and an undefined type
 * getIsObject<Item>(item, ["a"]) // Object check with keys and existing type
 * getIsObject<Item>(item, ["a"], true) // Object check with only at least one key
 * ```
 * @param obj - any type, variable that you want to check if it is an object.
 * @param keysToCheckFor - optional array of strings, each string is a key that should be present in the object.
 * - Note: If you provide an array of keys, you MUST also provide the object's type as a generic. This is for type safety. 
 * This results in the returned object being correctly typed checked so you don't have to do a ts ignore nor do you have to cast it.
 * @param hasAtLeastOneKey - optional boolean, default is `false`. If set to `true`, then this will only make sure one of the keys in the `keysToCheckFor` array exists in the object.
 * - Note: If provided, this now loses the ability to return the object type checked for keys with undefined or null values. Meaning, the type will be the same as what you pass in.
 */
export function getIsObject<T extends object>(obj: unknown): obj is T;
export function getIsObject<
    T extends object,
    K extends (keyof T)[] = (keyof T)[]
>(
    obj: unknown,
    keysToCheckFor: K
): obj is T & Required<Pick<T, K[number]>>;
export function getIsObject<
    T extends object,
    K extends (keyof T)[] = (keyof T)[],
>(
    obj: unknown,
    keysToCheckFor: K,
    hasAtLeastOneKey: boolean
): obj is T;
export function getIsObject(obj: unknown, keysToCheckFor?: PropertyKey[], hasAtLeastOneKey?: boolean): boolean {
    // Check if what was passed in is even an object
    const isObject = obj && obj !== null && typeof obj === "object" && !Array.isArray(obj);
    if (!isObject) return false;

    // if keysToCheckFor is provided, check if the object has those the keys
    if (keysToCheckFor && keysToCheckFor.length > 0){
        const doKeysExist = keysToCheckFor.map((key) => {
            if(!(key in obj)) return false;
            // At this point, JavaScript knows that the key exists in the object at run time, BUT because we allow the type of the object 
            // to be passed in or inferred, when we are writing this code TypeScript's types cannot know that the key exists in the object.
            // The casting below allows TypeScript to accept our additional check that for the value existing at `obj[key]`.
            const value = obj[key as keyof typeof obj];
            return value !== undefined && value !== null;
        });

        // if hasAtLeastOneKey is provided and is true, check if the object has at least one of the keys, otherwise check if all the keys exist
        return hasAtLeastOneKey ? doKeysExist.some((keyExists) => keyExists) : doKeysExist.every((keyExists) => keyExists);
    }
    return true;
}

/**
 * Returns an array of keys for a given object in a type safe way.
 * @param obj - object that you want to get the keys of.
 */
export const getObjectKeys = <T extends object, const K extends (keyof T)[]>(obj: T) => {
    return Object.keys(obj) as unknown as K;
}

/**
 * Returns a trimmed object by removing any keys that are not in the given `keysAllowed` array, without altering the original object.
 * @param obj - object that you want to trim.
 * @param keysAllowed - array of strings, each string is a key that should be present in the object.
 */
export const getTrimmedObject = <T extends object, K extends keyof T>(obj: T, keysAllowed: Array<K>): Pick<T, K> => {
    const trimmedObj = {} as Pick<T, K>;
    if(!getIsArray(keysAllowed)) return trimmedObj;
    if(!getIsObject(obj)) return trimmedObj;
    for (const key of keysAllowed) {
        if (key in obj) {
            trimmedObj[key] = obj[key];
        }
    }
    return trimmedObj;
}

/**
 * Without altering the original, sort an array in ascending order using the default comparison method and 
 * returns the new sorted array. If the given `array` is not actually an array, it will return an empty array.
 * @param array - array that you want to sort in ascending order.
 */
export const basicSort = <T>(array: T | Array<T>) => {
    if(!getIsArray(array)) return [];
    return [...array].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
};

/**
 * Without altering the original, sort an array of objects by a key in ascending order using the default comparison method 
 * and returns the new sorted array. If the given `array` is not actually an array, it will return an empty array.
 * @param array - array of objects that you want to sort in ascending order.
 * @param key - string, the key of the object that you want to sort by.
 */
export const basicSortOfObjectsByKey = <T extends object, K extends keyof T>(array: T | Array<T>, key: K) => {
    if(!getIsArray(array)) return [];
    return [...array].sort((a, b) => a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0);
}

/**
 * Converts any string to camelCase format.
 * @param str - any type, converts what is given to a string. The value you want to convert to camelCase.
 */
export const toCamelCase = (str: any) => {
    return `${str}`
        // Step 1: Fix ALL CAPS Prefixes (e.g., "IMAGEFile" → "ImageFile")
        .replace(/^[A-Z]+(?=[A-Z][a-z])/g, (match) => match[0] + match.slice(1).toLowerCase())

        // Step 2: Convert PascalCase to snake_case (inserting underscores)
        .replace(/([a-z])([A-Z])/g, "$1_$2")

        // Step 3: Replace all separators (spaces, periods, dashes) with underscores
        .replace(/[\s.\-]+/g, "_")

        // Step 4: Split by underscores, filter empty parts, and convert to camelCase
        .split("_")
        .filter(Boolean)
        .map((word, index) => {
            const wordPart1 = `${word[0]}`;
            const wordPart2 = `${word.slice(1)}`;
            return index === 0 ? word.toLowerCase() : wordPart1.toUpperCase() + wordPart2.toLowerCase()
        })
        .join("");
}

/**
 * Converts a camelCase string to a title case string.
 * @param camelCase - string in camelCase format that you want to convert to title case.
 */
export const camelToTitle = (camelCase: any) => {
    return `${camelCase}`
        .replace(/([A-Z])/g, (match) => ` ${match}`)
        .replace(/^./, (match) => match.toUpperCase())
        .trim();
}

/**
 * Logs an error message and additional data to the console, and throws an error with the message.
 * @param message - required string that represents the error message to be displayed when an error occurs.
 * @param data - optional json that allows you to pass additional information related to the error. This 
 * could be any type of data that you want to include when logging the error.
 * @param options - optional object that allows you to specify additional options for the function.
 * @param options.shouldLogError - optional boolean that determines whether the error should be logged to the console.
 */
export const handleError = (message: string, data?: any, options:{ shouldLogError?: boolean } = {}) => {
    const { shouldLogError } = { shouldLogError: true, ...(options ?? {}) };
    let msg = `❌ ${message}`;
    if(shouldLogError && data){
        msg = `${msg}     Check the console for more details.`;
        console.error(msg);
        console.log({ _message: msg, ...(data ?? {}) });
    } 
    throw new Error(msg);
}

/**
 * Returns a developer error message with a provided trace.
 * @param trace - string that represents the trace or stack trace of an error or issue in the code.
 */
export const getDevErrMsg = (trace: string) => `Developer Error | ${trace} > error:`

/**
 * Sanitizes a string by removing any spaces and/or special characters.
 * @param str - any type, converts what is given to a string, value you want to sanitize.
 * @param options - optional object, allows you to specify additional options for the function.
 * @param options.spacesAllowed - optional number, default is `0`. Specifies the number of spaces that should be allowed in the string.
 */
export const removeSpacesFromString = (str: any, options?: { spacesAllowed?: 0 | 1; }) => {
    if(getIsObject(str)) return "Cannot convert object to string";
    if(getIsArray(str)) return "Cannot convert array to string";
    const { spacesAllowed } = { spacesAllowed: 0, ...options };
    const strTrimmed = `${str}`.trim();
    if(!strTrimmed) return strTrimmed;
    if(spacesAllowed === 1) return strTrimmed.replace(/ +/g,' ')
    return strTrimmed.replaceAll(/\s/g, "");
}

/**
 * Sanitizes a string by removing any spaces and/or special characters.
 * @param str - any type, converts what is given to a string, value you want to sanitize.
 * @param options - optional object, allows you to specify additional options for the function.
 * @param options.specialty - optional string, default is `null`. Specifies the special case of the string we are dealing with.
 * @param options.spacesAllowed - optional number, default is `1`. Specifies the number of spaces that should be allowed in the string.
 */
export const sanitizeString = (str: any, options: Partial<SanitizeStringOptions>={}) => {
    const { specialty, spacesAllowed } = { ...DEFAULT_OPTIONS_FOR_sanitizeString, ...(options ?? {}) };
    const AUTO_ZERO_SPACES = [ "email", "int", "float", "date", "datetime" ];
    const strTrimmed = removeSpacesFromString(str, { 
        spacesAllowed: AUTO_ZERO_SPACES.includes(`${specialty}`) ? 0 : (spacesAllowed as 0 | 1)
    });
    if(!strTrimmed) return strTrimmed;
    switch(specialty){
        case "email": return strTrimmed.toLowerCase().replaceAll(/[&/\\#,+()$~%^'":*?<>{}]/g, "");
        case "int": 
            const strIntReplaced = strTrimmed.replaceAll(/[&/\\#,+()$~%.^'":*?<>{}]/g, "");
            const int = (!isNaN(strIntReplaced as any as number)) ? parseInt(strIntReplaced) : "Invalid Int";
            if(isNaN(int as any as number)) return null;
            return `${int}`;
        case "float": 
            const strFloatReplaced = strTrimmed.replaceAll(/[&/\\#,+()$~%^'":*?<>{}]/g, "");
            const float = (!isNaN(strFloatReplaced as any as number)) ? parseFloat(strFloatReplaced) : "Invalid Float";
            if(isNaN(float as any as number)) return null;
            return `${float}`;
        case "date": 
            const date = new Date(strTrimmed.replaceAll(/[&\\#,+()$~%.^'":*?<>{}]/g, ""));
            if(isNaN(date?.getTime())) return null;
            return `${date.toISOString().split("T")[0]}`;
        case "datetime": 
            const datetime = new Date(strTrimmed.replaceAll(/[&\\#,+()$~%.^'":*?<>{}]/g, ""));
            if(isNaN(datetime?.getTime())) return null;
            return datetime.toISOString();
        default: return strTrimmed.replaceAll(/[&/\\#,+()$~%.^'":*?<>{}]/g, "");
    }
}

/**
 * Sanitizes an object of strings by removing any spaces and/or special characters.
 * @param obj - object that you want to sanitize.
 * @param options - optional object, allows you to specify additional options for the function.
 * @param options.enforcedKeyFormat - optional string, default is `null`. Specifies the format that the keys should be in.
 * @param options.keysAllowed - optional array of strings, default is `null`. Specifies the keys that should be allowed in the object.
 * @param options.maxKeyLength - optional number, default is `50`. Specifies the maximum length of the keys that should be allowed in the object.
 * @param options.maxValueLength - optional number, default is `150`. Specifies the maximum length of the values that should be allowed in the object.
 * @param options.specialtyKeys - optional object, default is an empty object. Keys of this object should be the same as 
 * the keys of the object you want to sanitize. Values of this object are the `options` of the `sanitizeString` function.
 */
export const sanitizeObjectOfStrings = (
    obj: Record<string, any>, 
    options: {
        enforcedKeyFormat?: "camelCase" | "zeroSpaces" | "onlyCamelCase" | null;
        keysAllowed?: Array<string> | "matchOnlySpecialtyKeys";
        maxKeyLength?: number;
        maxValueLength?: number;
        specialtyKeys?: Record<string, Partial<SanitizeStringOptions>> 
    }={}
) => {
    if(!getIsObject(obj)) return {};
    const { 
        enforcedKeyFormat, 
        keysAllowed,
        maxKeyLength,
        maxValueLength,
        specialtyKeys,
    } = { 
        enforcedKeyFormat: null, 
        keysAllowed: null,
        maxKeyLength: 50,
        maxValueLength: 150,
        specialtyKeys: {},
        ...(options || {}) 
    };
    const objKeys = Object.keys(obj || {});
    const keysOfSpecialtyKeys = Object.keys(specialtyKeys || {});
    const temp_keysAllowed = keysAllowed === "matchOnlySpecialtyKeys" ? keysOfSpecialtyKeys : (keysAllowed || objKeys);
    const keysAllowedToAdd = [ ...new Set([ ...temp_keysAllowed, ...keysOfSpecialtyKeys ]) ];
    let sanitizedObj: Record<string, string> = {};
    for (let k of objKeys) {

        // Sanitize the key
        const key = enforcedKeyFormat === "camelCase" 
            ? sanitizeString(toCamelCase(k), { spacesAllowed: 0 }) 
            : enforcedKeyFormat === "zeroSpaces" 
                ? sanitizeString(k, { spacesAllowed: 0 }) 
                : sanitizeString(k, { spacesAllowed: 1 });
        if(!key) continue;
        if(key.length > maxKeyLength) continue;

        // Check if the key is allowed
        const isKeyAllowed = keysAllowedToAdd.includes(key) || keysAllowedToAdd.includes(k);
        if(!isKeyAllowed) continue;

        // Sanitize the value
        const sanitizedValue = sanitizeString(obj[key], specialtyKeys[key] || specialtyKeys[k] || undefined);
        if(!sanitizedValue) continue;
        if(sanitizedValue.length > maxValueLength) continue;

        // Add the sanitized key and value to the sanitized data from object
        sanitizedObj[key] = sanitizedValue;
    }
    return sanitizedObj;
}

/**
 * Converts given values into strings then compares those two strings, with an option for case sensitivity.
 * @param a - any type, the first value to convert into a string and compare.
 * @param b - any type, the section value to convert into a string and compare.
 * @param options - optional object of options for the function.
 * @param options.debug - boolean, default is `false`. Set to `true` to add console logs.
 * @param options.isCaseSensitive - boolean, default is `false`. Set to `true` to make sure values match in a case sensitive way.
 * @param options.shouldAllFalsyValuesMatch - boolean, default is `false`. Set to `true` to match any falsy value to each other. 
 * For example, setting this option to `true` would allow `null = undefined`. This is the same functionality as the 
 * `areBothValuesFalsyMatters` option from the JavaScript version of this function.
 * @param options.shouldRunToCamelCase - boolean, default is `false`. Set to `true` to run the `toCamelCase`
 * function on both values before comparing them. This is best used when comparing a "display" value to a "key" value.
 * @param options.spacesAllowed - optional number, default is `1`. Specifies the number of spaces that should be allowed in the string.
 * @param options.specialty - optional string, default is `null`. Specifies the special case of the string we are dealing with.
 */
export const toStringComparison = (a: any, b: any, options: Partial<ToStringComparisonOptions> = {}) => {
    const optionsToUse = { ...DEFAULT_OPTIONS_FOR_toStringComparison, ...(options || {}) };
    const sanitizeStringOptions = getTrimmedObject(optionsToUse, ["spacesAllowed", "specialty"]);
    const {
        debug,
        isCaseSensitive, 
        shouldAllFalsyValuesMatch,
        shouldRunToCamelCase,
    } = optionsToUse;

    if(debug) console.log({ trace:"toStringComparison", a, b, options })
    if(shouldAllFalsyValuesMatch && (!a) && (!b)) return true;

    const aSanitized = sanitizeString(a, sanitizeStringOptions);
    const bSanitized = sanitizeString(b, sanitizeStringOptions);
    if((!aSanitized) || (!bSanitized)){
        if(debug) console.log("toStringComparison failed during sanitizeString due to a resulting `null`", { aSanitized, bSanitized });
        return aSanitized === bSanitized;
    }
    if(debug) console.log({ trace:"toStringComparison", aSanitized, bSanitized });
    if(isCaseSensitive && !shouldRunToCamelCase) return aSanitized === bSanitized;

    let aValue = shouldRunToCamelCase ? toCamelCase(aSanitized) : aSanitized;
    let bValue = shouldRunToCamelCase ? toCamelCase(bSanitized) : bSanitized;
    if(debug) console.log({ trace:"toStringComparison", aValue, bValue })
    if(isCaseSensitive) return aValue === bValue;
    return aValue.toLowerCase() === bValue.toLowerCase();
}

/**
 * Checks if a given value is included in an array, with an optional `keys` option for arrays of objects.
 * - Total Overloads Available: 4
 * - Overload is determined by you passing in `keys` in the `options` parameter and/or setting `shouldReturnFound` to `true` in the `options` parameter.
 * - By default, the function will return a boolean value indicating whether the value is included in the array.
 * - If you set `shouldReturnFound` to `true` in the `options` parameter, the function will return an object with 
 * the `index` of the found value, the `key` of the found value, and the `found` value itself.
 * - If you pass in `keys` in the `options` parameter, you are telling the function that you gave it an array of objects.
 * The function will then loop through the keys you provided and check if the value is included in the object.
 * - All Usage Examples:
 * ```
 * // Simple check like we used to do with `isIncluded` or standard `array.includes` but type safe
 * getIsIncluded(array, value)
 * // Check if the value is included on one of the given keys within the array of objects
 * getIsIncluded(array, value, { keys: ["a", "b"] })
 * // Check if the value is included in the array and return the index, key, and found value
 * const { index, key, found } =  getIsIncluded(array, value, { shouldReturnFound: true });
 * // Check if the value is included on one of the given keys within the array of objects and return the index, key, and found value
 * const { index, key, found } =  getIsIncluded(array, value, { 
 *     shouldReturnFound: true, 
 *     keys: ["a", "b"] 
 * });
 * ```
 * @param array - array of any type, the array in which you want to check for the presence of a specific value.
 * @param value - any type, represents the value that you want to check if it is included in the array.
 * @param options - optional object of options for the function.
 * @param options.keys - optional array of strings, each string is a key that should be present in the object and will be used to look for the value.
 * @param options.shouldReturnFound - optional boolean, default is `false`. If set to `true`, the function will 
 * return an object with the `index` of the found value, the `key` of the found value, and the `found` value itself.
 * @param options.shouldRunToStringComparison - optional boolean, default is `true`. If set to `false`, the function will
 * not run the `toStringComparison` function to look for the match. Note that options explained below will not be used as 
 * they are all for the `toStringComparison` function.
 * @param options.debug - boolean, default is `false`. Set to `true` to add console logs.
 * @param options.isCaseSensitive - boolean, default is `false`. Set to `true` to make sure values match in a case sensitive way.
 * @param options.shouldAllFalsyValuesMatch - boolean, default is `false`. Set to `true` to match any falsy value to each other. 
 * For example, setting this option to `true` would allow `null = undefined`. This is the same functionality as the 
 * `areBothValuesFalsyMatters` option from the JavaScript version of this function.
 * @param options.shouldRunToCamelCase - boolean, default is `false`. Set to `true` to run the `toCamelCase`
 * function on both values before comparing them. This is best used when comparing a "display" value to a "key" value.
 * @param options.spacesAllowed - optional number, default is `1`. Specifies the number of spaces that should be allowed in the string.
 * @param options.specialty - optional string, default is `null`. Specifies the special case of the string we are dealing with.
 */
export function getIsIncluded<T>(
    array: readonly T[],
    value: unknown,
    options?: Partial<GetIsIncludedOptions> & {
        keys?: undefined;
        shouldReturnFound?: false;
    },
): value is T;
export function getIsIncluded<T>(
    array: readonly T[],
    value: unknown,
    options: Partial<GetIsIncludedOptions> & {
        keys?: undefined;
        shouldReturnFound: true;
    }
): { index: number; key: null; found: T | null };
export function getIsIncluded<
    T extends Record<PropertyKey, unknown>,
    const K extends readonly (keyof T)[]
>(
    array: readonly T[],
    value: unknown,
    options: Partial<GetIsIncludedOptions> & {
        keys: K;
        shouldReturnFound?: false;
    }
): value is T[K[number]];
export function getIsIncluded<
    T extends Record<PropertyKey, unknown>,
    const K extends readonly (keyof T)[]
>(
    array: readonly T[],
    value: unknown,
    options: Partial<GetIsIncludedOptions> & {
        keys: K;
        shouldReturnFound: true;
    }
): { index: number; key: K[number] | null; found: T | null };
export function getIsIncluded(
    array: readonly unknown[],
    value: unknown,
    options?: Partial<GetIsIncludedOptions> & {
        keys?: PropertyKey[];
    }
){
    const optionsToUse = { ...DEFAULT_OPTIONS_FOR_getIsIncluded, ...(options || {}) };
    const toStringComparisonOptions = getTrimmedObject(optionsToUse, getObjectKeys(DEFAULT_OPTIONS_FOR_toStringComparison));
    const { keys, shouldReturnFound, shouldRunToStringComparison } = optionsToUse;
    const isDealingWithObjectArray = getIsObject(array[0]) && getIsArray(keys);
    let detailsAboutFound: { 
        index: number;
        key: PropertyKey | null;
        found: unknown; 
    } = { 
        index: -1,
        key: null,
        found: null 
    };

    // Make sure we have everything we need correctly at runtime
    if(!getIsArray(array)) return shouldReturnFound ? detailsAboutFound : false;
    if(getIsObject(array[0]) && (!getIsArray(keys))) {
        console.error("getIsIncluded found that the given `array` is an array of objects, but no `keys` were provided within the `options` parameter!");
        return shouldReturnFound ? detailsAboutFound : false;
    };

    // Loop through the array and check each item until we find a match
    for(let i = 0; i < array.length; i++){
        const item = array[i];

        // Check if we are dealing with an object array
        if(isDealingWithObjectArray && getIsObject(item)){

            // Loop through the keys that we need to check on
            for(let i = 0; i < keys.length; i++){
                const key = keys[i];
                if(!key) continue;
                if(!(key in item)) continue;

                // At this point, JavaScript knows that the key exists in the object at run time, BUT because we allow the type of the object 
                // to be passed in or inferred, when we are writing this code TypeScript's types cannot know that the key exists in the object.
                // The casting below allows TypeScript to accept our additional check that for the value existing at `item[key]`.
                const valueAtKeyOfObject = item[key as keyof typeof item];
                if(shouldRunToStringComparison && toStringComparison(valueAtKeyOfObject, value, toStringComparisonOptions)){
                    detailsAboutFound = { index: i, key, found: item };
                    break;
                }
                if((!shouldRunToStringComparison) && valueAtKeyOfObject === value){
                    detailsAboutFound = { index: i, key, found: item };
                    break;
                }
            }

            // If we have found the object, break out of the loop
            if(detailsAboutFound.found !== null) break;
        } else {
            // We are not dealing with an object array, so we can just check the value
            if(shouldRunToStringComparison && toStringComparison(item, value, toStringComparisonOptions)){
                detailsAboutFound = { index: i, key: null, found: item };
                break;
            }
            if((!shouldRunToStringComparison) && item === value){
                detailsAboutFound = { index: i, key: null, found: item };
                break;
            }
        }
    }

    // Return the found object or a boolean if found or not
    return shouldReturnFound ? detailsAboutFound : detailsAboutFound.found !== null;
}

/**
 * Calculates the sum of all the values in an array.
 * - Total Overloads Available: 2
 * - Overload is determined by how many parameters you pass into this function.
 * - All overloads of the function will return the sum of all the values in the array as a number.
 * - If you pass in a `key` parameter, you are telling the function that you gave it an array of 
 * objects and will use the values of whatever is at the position of the `key` parameter to sum up.
 * - Note: if any falsy or non-numeric values are found, they will be seen as 0. Although, you can pass in a 
 * array strings because we use `sanitizeString` with the `specialty` option set to `int` to convert whatever 
 * type it is to a string or null. Again, if falsy, 0 will be used, we then `parseInt` the string to get a number.
 * @param array - array of numbers, strings, or objects that you want to calculate the sum of.
 * @param key - optional string, default is `null`. If given, will calculate the sum of the values in `array` where 
 * the key matches the given `key`.
 */
export function calculateSumFromArray<T>(
    array: readonly T[],
): number;
export function calculateSumFromArray<
    T extends object, 
    K extends keyof T
>(
    array: readonly T[],
    key: K,
): number;
export function calculateSumFromArray(
    array: readonly unknown[],
    key?: PropertyKey,
){
    if(!getIsArray(array)) return 0;
    return [...array].map(x => {
        if(getIsObject(x)){
            if(!key) return 0;
            if(!(key in x)) return 0;
            const stringValue = sanitizeString(`${x[key as keyof typeof x]}`, { specialty: "int" });
            if(!stringValue) return 0;
            return parseInt(stringValue);
        }
        const stringValue = sanitizeString(`${x}`, { specialty: "int" });
        if(!stringValue) return 0;
        return parseInt(stringValue);
    }).reduce((a, b) => a + b, 0);
}

/**
 * Takes a number (as any type) and returns it as a two-digit string with a leading zero if necessary.
 * @param num - any type, represents the number to be normalized.
 */
export const normalizeTwoDigitNumber = (num: any) => {
    const stringValue = sanitizeString(`${num}`, { specialty: "int" });
    if(!stringValue) return "00";
    const numValue = parseInt(stringValue);
    return numValue < 10 ? `0${stringValue}` : stringValue;
}

/**
 * Compares two arrays for equality after sorting them.
 * Note: This will not work on an array of objects nor an array of arrays.
 * @param a - first array that you want to compare for equality with another array.
 * @param b - second array that you want to compare for equality with the first array of `a`.
 * @param options - optional object of options for the function.
 * @param options.shouldRunToStringComparison - optional boolean, default is `true`. If set to `false`, the function will
 * not run the `toStringComparison` function to look for the match. Note that options explained below will not be used as 
 * they are all for the `toStringComparison` function.
 * @param options.debug - boolean, default is `false`. Set to `true` to add console logs.
 * @param options.isCaseSensitive - boolean, default is `false`. Set to `true` to make sure values match in a case sensitive way.
 * @param options.shouldAllFalsyValuesMatch - boolean, default is `false`. Set to `true` to match any falsy value to each other. 
 * For example, setting this option to `true` would allow `null = undefined`. This is the same functionality as the 
 * `areBothValuesFalsyMatters` option from the JavaScript version of this function.
 * @param options.shouldRunToCamelCase - boolean, default is `false`. Set to `true` to run the `toCamelCase`
 * function on both values before comparing them. This is best used when comparing a "display" value to a "key" value.
 * @param options.spacesAllowed - optional number, default is `1`. Specifies the number of spaces that should be allowed in the string.
 * @param options.specialty - optional string, default is `null`. Specifies the special case of the string we are dealing with.
 */
export const areArraysEqual = (a: Array<any>, b: Array<any>, options: {
    shouldRunToStringComparison?: boolean;
} & Partial<ToStringComparisonOptions> = {}) => {
    const optionsToUse = { shouldRunToStringComparison:true, ...DEFAULT_OPTIONS_FOR_toStringComparison, ...(options || {}) };
    if(optionsToUse.debug) console.log({ trace:"areArraysEqual", a, b, options })
    if(!(getIsArray(a) && getIsArray(b))) return false;
    if(a.length !== b.length) return false;
    const aSorted = basicSort(a);
    const bSorted = basicSort(b);
    if(optionsToUse.debug) console.log({ trace:"areArraysEqual", aSorted, bSorted })
    return aSorted.every((value, index) => {
        if(optionsToUse.shouldRunToStringComparison) return toStringComparison(value, bSorted[index], optionsToUse);
        return value && bSorted[index] && (value === bSorted[index]);
    });
}