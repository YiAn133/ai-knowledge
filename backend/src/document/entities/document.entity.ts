import {Column,CreateDateColumn,Entity,PrimaryColumn,UpdateDateColumn} from 'typeorm'

import { bigintTransformer } from '../../transformers/bigint.tranformer.js'

import {DocumentStatus} from '../document-status.js'

export {DocumentStatus}

@Entity('kh_document')
export class DocumentEntity{
    @PrimaryColumn({type:'bigint',transformer:bigintTransformer})
    id:string

    @Column({type:'varchar'})
    title:string

    @Column({name:"content_id",type:"varchar",unique:true})
    contentId:string

    @Column({type:'varchar',nullable:true})
    summary?:string | null

    @Column({name:'category_id',type:'bigint',nullable:true,transformer:bigintTransformer})
    categoryId?:string | null

    @Column({name:'team_id',type:'bigint',nullable:true,transformer:bigintTransformer})
    teamId?:string | null

    @Column({name:'author_id',type:'bigint',nullable:true,transformer:bigintTransformer})
    authId?:string | null

    @Column({name:'cover_image',type:'varchar',nullable:true})
    coverImage?:string | null

    @Column({type:'varchar',nullable:true})
    tags?:string | null

    @Column({type:'smallint',default:DocumentStatus.Draft})
    status?:DocumentStatus

    @Column({type:'varchar',nullable:true})
    remark?:string | null

    @Column({name:'view_count',type:'int',default:0})
    viewCount?:number

    @Column({name:'comment_count',type:'int',default:0})
    commentCount?:number

    @Column({name:'favourite_count',type:'int',default:0})
    favouriteCount?:number

    @Column({name:'word_count',type:'int',default:0})
    wordCount:number

    @Column({name:'publish_time',type:'timestamp',nullable:true})
    publishTime?:Date | null

    @Column({name:'is_public',type:'timestamp',nullable:true})
    isPublic:boolean

    @CreateDateColumn({ name: 'create_at', type: 'timestamp' })
    createdAt: Date

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updateAt: Date

    @Column({
        name: 'create_by',
        type: 'bigint',
        nullable: true,
        transformer: bigintTransformer,
    })
    createBy?: string | null;

    @Column({
        name: 'update_by',
        type: 'bigint',
        nullable: true,
        transformer: bigintTransformer,
    })
    updateBy?: string | null;

    @Column({ type: 'boolean', default: false })
    deleted: boolean;

}