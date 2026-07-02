import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class GrantSubscriptionDto {
  @ApiProperty({ description: "Target user id" })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: "premium-monthly", description: "Plan code to grant" })
  @IsString()
  @IsNotEmpty()
  planCode!: string;
}
