import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsString, Length, MaxLength, MinLength } from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "sokha@example.com" })
  @Transform(({ value }: { value: string }) => value.trim().toLowerCase())
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 8, maxLength: 128, example: "Str0ngPass!123" })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiProperty({ example: "Sokha" })
  @Transform(({ value }: { value: string }) => value.trim())
  @IsString()
  @Length(1, 100)
  displayName!: string;
}
