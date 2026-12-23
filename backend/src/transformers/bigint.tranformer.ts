import {ValueTransformer} from 'typeorm'

export const bigintTransformer:ValueTransformer = {
    to:(v) => v,
    from:(v) => (v == null ? v : String(v))
}